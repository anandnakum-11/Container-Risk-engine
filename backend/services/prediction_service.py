import os
import pandas as pd
import numpy as np
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    confusion_matrix, roc_curve, auc, precision_recall_curve,
)
from sklearn.model_selection import train_test_split
from engine.riskengine import SmartContainerRiskEngine
from utils.file_utils import smart_read_file

# ── Global state ──
engine = SmartContainerRiskEngine()
model_trained = False
last_results_df = None
last_metrics = None  # Evaluation metrics from training data


def load_model():
    """Auto-train on historical data at startup."""
    global model_trained, last_metrics

    # services/ -> backend/ -> project_root/
    project_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    data_dir = os.path.join(project_root, "data")

    candidates = [
        os.path.join(data_dir, "historical_data.csv"),
        os.path.join(data_dir, "Historical Data.csv.xls"),
    ]

    # Also check backend directory as fallback
    backend_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    candidates.append(os.path.join(backend_dir, "Historical Data.csv.xls"))

    for path in candidates:
        if os.path.exists(path):
            try:
                print(f"[SERVICE] Loading training data from: {path}")
                df = smart_read_file(path)
                # Rename long column name to what the engine expects
                if "Trade_Regime (Import / Export / Transit)" in df.columns:
                    df.rename(columns={"Trade_Regime (Import / Export / Transit)": "Trade_Regime"}, inplace=True)
                # Stratified 80/20 split — evaluate on held-out test set, NOT training data
                df_train, df_test = df, None
                if "Clearance_Status" in df.columns:
                    _labels = df["Clearance_Status"].apply(lambda x: 0 if str(x).lower() == "clear" else 1)
                    try:
                        df_train, df_test = train_test_split(df, test_size=0.2, random_state=42, stratify=_labels)
                    except Exception:
                        df_train, df_test = train_test_split(df, test_size=0.2, random_state=42)

                engine.train(df_train)
                model_trained = True
                print(f"[SERVICE] Model trained on {len(df_train)} rows ({len(df_test) if df_test is not None else 0} held out for eval).")

                # Skip caching startup metrics — metrics only generated when user uploads data
                if df_test is not None and len(df_test) > 10:
                    try:
                        _startup_metrics = evaluate_model(df_test)
                        print(f"[SERVICE] Test Accuracy={_startup_metrics['accuracy']:.4f}, Weighted F1={_startup_metrics['weighted_f1']:.4f}")
                    except Exception as e:
                        print(f"[SERVICE] Evaluation failed: {e}")

                return
            except Exception as e:
                print(f"[SERVICE] Training failed on {path}: {e}")

    print("[SERVICE] WARNING: No historical data found. Model not trained.")


def is_ready():
    return model_trained


def get_metrics():
    """Return cached evaluation metrics."""
    return last_metrics


def evaluate_model(df):
    """Run full evaluation using the engine's evaluate method + additional metrics."""
    df_eval = df.copy()
    # Rename long column name
    if "Trade_Regime (Import / Export / Transit)" in df_eval.columns:
        df_eval.rename(columns={"Trade_Regime (Import / Export / Transit)": "Trade_Regime"}, inplace=True)
    df_eval = engine.clean_data(df_eval)

    if "Clearance_Status" not in df_eval.columns:
        return None

    # Use engine's built-in evaluate
    engine_metrics = engine.evaluate(df_eval.copy())

    # Also compute accuracy and precision
    df_pred = df_eval.copy()
    df_pred["Risk"] = df_pred["Clearance_Status"].apply(
        lambda x: 0 if str(x).strip().lower() in ("clear", "cleared") else 1
    )
    predictions = engine.predict_dataframe(df_pred.copy())
    y_true = df_pred["Risk"]
    y_pred = (predictions["Risk_Level"] == "Critical").astype(int)
    y_scores = predictions["Risk_Score"].values

    # Guard: if all samples belong to one class, evaluation metrics are undefined
    if len(y_true.unique()) < 2:
        return None

    acc = accuracy_score(y_true, y_pred)
    prec = precision_score(y_true, y_pred, pos_label=1, zero_division=0)
    rec = recall_score(y_true, y_pred, pos_label=1, zero_division=0)
    f1 = f1_score(y_true, y_pred, pos_label=1, zero_division=0)
    macro_f1 = f1_score(y_true, y_pred, average="macro", zero_division=0)
    weighted_f1 = f1_score(y_true, y_pred, average="weighted", zero_division=0)
    prec_macro = precision_score(y_true, y_pred, average="macro", zero_division=0)
    rec_macro = recall_score(y_true, y_pred, average="macro", zero_division=0)
    cm = confusion_matrix(y_true, y_pred)

    # Per-class metrics for charts
    prec_low = precision_score(y_true, y_pred, pos_label=0, zero_division=0)
    rec_low = recall_score(y_true, y_pred, pos_label=0, zero_division=0)
    f1_low = f1_score(y_true, y_pred, pos_label=0, zero_division=0)

    # ROC curve — replace NaN with None for JSON safety
    fpr_arr, tpr_arr, _ = roc_curve(y_true, y_scores)
    roc_auc_val = auc(fpr_arr, tpr_arr)
    step_roc = max(1, len(fpr_arr) // 100)
    def _safe(v):
        f = float(v)
        return None if (f != f) else round(f, 4)  # nan != nan
    roc_data = [
        {"fpr": _safe(f), "tpr": _safe(t)}
        for f, t in zip(fpr_arr[::step_roc], tpr_arr[::step_roc])
    ]
    # Ensure last point is included
    if roc_data and (roc_data[-1]["fpr"] != _safe(fpr_arr[-1])):
        roc_data.append({"fpr": _safe(fpr_arr[-1]), "tpr": _safe(tpr_arr[-1])})

    # Precision-Recall curve
    prec_arr, rec_arr, _ = precision_recall_curve(y_true, y_scores)
    pr_auc_val = auc(rec_arr, prec_arr)
    step_pr = max(1, len(prec_arr) // 100)
    pr_data = [
        {"recall": round(float(r), 4), "precision": round(float(p), 4)}
        for p, r in zip(prec_arr[::step_pr], rec_arr[::step_pr])
    ]
    if pr_data and (pr_data[-1]["recall"] != round(float(rec_arr[-1]), 4)):
        pr_data.append({"recall": round(float(rec_arr[-1]), 4), "precision": round(float(prec_arr[-1]), 4)})

    roc_auc_safe = _safe(roc_auc_val)
    pr_auc_safe = _safe(pr_auc_val)

    return {
        "accuracy": round(float(acc), 4),
        "precision_critical": round(float(prec), 4),
        "recall_critical": round(float(rec), 4),
        "f1_critical": round(float(f1), 4),
        "precision_low": round(float(prec_low), 4),
        "recall_low": round(float(rec_low), 4),
        "f1_low": round(float(f1_low), 4),
        "macro_f1": round(float(macro_f1), 4),
        "weighted_f1": round(float(weighted_f1), 4),
        "precision_macro": round(float(prec_macro), 4),
        "recall_macro": round(float(rec_macro), 4),
        "confusion_matrix": cm.tolist(),
        "roc_curve": roc_data,
        "roc_auc": roc_auc_safe,
        "pr_curve": pr_data,
        "pr_auc": pr_auc_safe,
        "total_samples": int(len(y_true)),
        "total_critical": int(y_true.sum()),
        "total_low": int((y_true == 0).sum()),
        # For bar charts
        "per_class": [
            {"class": "Low Risk", "precision": round(float(prec_low), 4), "recall": round(float(rec_low), 4), "f1": round(float(f1_low), 4)},
            {"class": "Critical Risk", "precision": round(float(prec), 4), "recall": round(float(rec), 4), "f1": round(float(f1), 4)},
        ],
        "overall": [
            {"metric": "Accuracy", "value": round(float(acc), 4)},
            {"metric": "Precision", "value": round(float(prec_macro), 4)},
            {"metric": "Recall", "value": round(float(rec_macro), 4)},
            {"metric": "F1 Score", "value": round(float(macro_f1), 4)},
            {"metric": "Weighted F1", "value": round(float(weighted_f1), 4)},
        ],
    }


def predict_dataframe(df):
    """Run predictions on entire DataFrame — no row limits."""
    global last_results_df, last_metrics

    df_raw = df.copy()
    # Rename long column name
    if "Trade_Regime (Import / Export / Transit)" in df_raw.columns:
        df_raw.rename(columns={"Trade_Regime (Import / Export / Transit)": "Trade_Regime"}, inplace=True)
    df_raw = engine.clean_data(df_raw)

    # Run predictions on ALL rows
    results_df = engine.predict_dataframe(df_raw.copy())

    # Merge extra columns for detail panel
    detail_cols = [
        "Container_ID", "Origin_Country", "Destination_Country",
        "Declared_Value", "Declared_Weight", "Measured_Weight",
        "Dwell_Time_Hours", "Shipping_Line", "Trade_Regime", "Importer_ID",
    ]

    # The engine returns a full df with all columns, extract what we need
    output_cols = ["Container_ID", "Risk_Score", "Risk_Level", "Explanation", "ML_Anomaly"]
    for col in detail_cols:
        if col in results_df.columns and col not in output_cols:
            output_cols.append(col)

    existing_cols = [c for c in output_cols if c in results_df.columns]
    export_df = results_df[existing_cols].copy()
    export_df["Risk_Score"] = export_df["Risk_Score"].round(4)

    # Store for CSV download
    last_results_df = export_df.copy()

    # Try to compute evaluation metrics if Clearance_Status exists
    if "Clearance_Status" in df.columns:
        try:
            last_metrics = evaluate_model(df.copy())
        except Exception as e:
            print(f"[SERVICE] Evaluation on upload failed: {e}")

    # Build summary
    total = len(export_df)
    critical = int((export_df["Risk_Level"] == "Critical").sum())
    low = int((export_df["Risk_Level"] == "Low").sum())
    avg_score = round(float(export_df["Risk_Score"].mean()), 4)
    anomalies = int(export_df["ML_Anomaly"].sum()) if "ML_Anomaly" in export_df.columns else 0

    # Country risk breakdown
    country_risk = []
    if "Origin_Country" in export_df.columns:
        cr = (
            export_df[export_df["Risk_Level"] == "Critical"]
            .groupby("Origin_Country").size()
            .sort_values(ascending=False).head(10).reset_index()
        )
        cr.columns = ["country", "count"]
        country_risk = cr.to_dict("records")

    # Route risk breakdown
    route_risk = []
    if "Origin_Country" in export_df.columns and "Destination_Country" in export_df.columns:
        export_df["_route"] = export_df["Origin_Country"].astype(str) + " -> " + export_df["Destination_Country"].astype(str)
        rr = (
            export_df[export_df["Risk_Level"] == "Critical"]
            .groupby("_route").size()
            .sort_values(ascending=False).head(10).reset_index()
        )
        rr.columns = ["route", "count"]
        route_risk = rr.to_dict("records")
        export_df.drop(columns=["_route"], inplace=True)

    # Importer risk
    importer_risk = []
    if "Importer_ID" in export_df.columns:
        ir = (
            export_df[export_df["Risk_Level"] == "Critical"]
            .groupby("Importer_ID").size()
            .sort_values(ascending=False).head(10).reset_index()
        )
        ir.columns = ["importer", "count"]
        importer_risk = ir.to_dict("records")

    # Importer anomaly scatter: importer_activity vs risk_score (sampled)
    importer_anomaly_scatter = []
    if "Importer_ID" in results_df.columns and "importer_activity" in results_df.columns:
        scatter_df = results_df[["Importer_ID", "importer_activity", "Risk_Score", "ML_Anomaly"]].copy()
        scatter_df = scatter_df.dropna()
        if len(scatter_df) > 300:
            scatter_df = scatter_df.sample(300, random_state=42)
        importer_anomaly_scatter = [
            {
                "importer": str(r["Importer_ID"]),
                "activity": int(r["importer_activity"]),
                "risk_score": round(float(r["Risk_Score"]), 4),
                "anomaly": int(r["ML_Anomaly"]),
            }
            for _, r in scatter_df.iterrows()
        ]

    records = export_df.to_dict("records")

    # Save predictions CSV to backend/output/
    _save_predictions_csv(export_df)

    return {
        "summary": {
            "total": total,
            "critical": critical,
            "low": low,
            "avg_score": avg_score,
            "anomalies": anomalies,
        },
        "country_risk": country_risk,
        "route_risk": route_risk,
        "importer_risk": importer_risk,
        "importer_anomaly_scatter": importer_anomaly_scatter,
        "metrics": last_metrics,
        "results": records,
    }


def predict_single_container(data: dict):
    """Predict risk for a single container from JSON input."""
    df = pd.DataFrame([data])
    results = engine.predict_dataframe(df)
    row = results.iloc[0]
    return {
        "Container_ID": str(row.get("Container_ID", "")),
        "Risk_Score": round(float(row["Risk_Score"]), 4),
        "Risk_Level": str(row["Risk_Level"]),
        "Explanation": str(row["Explanation"]),
        "ML_Anomaly": int(row.get("ML_Anomaly", 0)),
    }


def _save_predictions_csv(df):
    """Save predictions DataFrame to backend/output/predictions.csv."""
    try:
        export_cols = ["Container_ID", "Risk_Score", "Risk_Level", "Explanation"]
        existing_cols = [c for c in export_cols if c in df.columns]
        out_df = df[existing_cols].copy()
        output_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "output")
        os.makedirs(output_dir, exist_ok=True)
        out_df.to_csv(os.path.join(output_dir, "predictions.csv"), index=False)
    except Exception as e:
        print(f"[SERVICE] Failed to save predictions CSV: {e}")


def export_predictions_csv():
    """Return last predictions as CSV bytes."""
    global last_results_df

    if last_results_df is None or last_results_df.empty:
        return None

    export_cols = ["Container_ID", "Risk_Score", "Risk_Level", "Explanation"]
    existing_cols = [c for c in export_cols if c in last_results_df.columns]
    export_df = last_results_df[existing_cols].copy()
    return export_df.to_csv(index=False).encode()
