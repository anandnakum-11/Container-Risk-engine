import pandas as pd
import numpy as np
import joblib
from xgboost import XGBClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.ensemble import IsolationForest
from sklearn.metrics import f1_score, recall_score, confusion_matrix


class SmartContainerRiskEngine:

    def __init__(self):

        self.model = None
        self.encoders = {}
        self.importer_counts = None
        self.iso = None


# ==================================================
# TRAIN MODEL
# ==================================================

    def train(self, df):

        df = self.clean_data(df)

        df["Risk"] = df["Clearance_Status"].apply(
            lambda x: 0 if str(x).strip().lower() in ("clear", "cleared") else 1
        )

        df = self.feature_engineering(df)

        df = self.encode_features(df, train=True)

        X = df[self.get_features()]
        y = df["Risk"]

        n_pos = int((y == 1).sum())
        n_neg = int((y == 0).sum())
        spw = round(n_neg / max(n_pos, 1), 2)

        self.model = XGBClassifier(
            n_estimators=400,
            max_depth=6,
            learning_rate=0.05,
            subsample=0.8,
            colsample_bytree=0.8,
            min_child_weight=3,
            gamma=0.05,
            reg_alpha=0.05,
            reg_lambda=1.0,
            scale_pos_weight=spw,
            n_jobs=-1,
            random_state=42
        )

        self.model.fit(X, y)

        self.iso = IsolationForest(contamination=0.05, random_state=42)

        self.iso.fit(X)


# ==================================================
# DATA CLEANING
# ==================================================

    def clean_data(self, df):

        df.columns = df.columns.str.strip()

        numeric_cols = [
            "Declared_Value",
            "Declared_Weight",
            "Measured_Weight",
            "Dwell_Time_Hours"
        ]

        for col in numeric_cols:

            df[col] = (
                df[col]
                .astype(str)
                .str.replace(",", "")
                .str.replace("kg", "")
                .str.strip()
            )

            df[col] = pd.to_numeric(df[col], errors="coerce")

        df[numeric_cols] = df[numeric_cols].fillna(0)

        return df


# ==================================================
# FEATURE ENGINEERING
# ==================================================

    def feature_engineering(self, df):

        df["weight_diff"] = abs(
            df["Declared_Weight"] - df["Measured_Weight"]
        )

        df["weight_mismatch_pct"] = (
            df["weight_diff"] / (df["Declared_Weight"] + 1)
        )

        df["value_per_weight"] = (
            df["Declared_Value"] / (df["Declared_Weight"] + 1)
        )

        df["route"] = (
            df["Origin_Country"].astype(str) +
            "_" +
            df["Destination_Country"].astype(str)
        )

        if self.importer_counts is None:
            self.importer_counts = df["Importer_ID"].value_counts()

        df["importer_activity"] = df["Importer_ID"].map(
            self.importer_counts
        )

        df["weight_anomaly"] = df["weight_mismatch_pct"].apply(
            lambda x: 1 if x > 0.08 else 0
        )

        value_threshold = df["value_per_weight"].quantile(0.95)

        df["value_anomaly"] = df["value_per_weight"].apply(
            lambda x: 1 if x > value_threshold else 0
        )

        importer_threshold = df["importer_activity"].quantile(0.05)

        df["importer_anomaly"] = df["importer_activity"].apply(
            lambda x: 1 if x < importer_threshold else 0
        )

        return df


# ==================================================
# ENCODING
# ==================================================

    def encode_features(self, df, train=False):

        categorical_cols = [
            "Origin_Country",
            "Destination_Country",
            "Destination_Port",
            "Shipping_Line",
            "Trade_Regime",
            "route"
        ]

        for col in categorical_cols:

            if train:

                le = LabelEncoder()

                df[col] = le.fit_transform(df[col].astype(str))

                self.encoders[col] = le

            else:

                le = self.encoders[col]

                df[col] = df[col].astype(str)

                df[col] = df[col].map(
                    lambda s: s if s in le.classes_ else le.classes_[0]
                )

                df[col] = le.transform(df[col])

        return df


# ==================================================
# FEATURES
# ==================================================

    def get_features(self):

        return [
            "Declared_Value",
            "Declared_Weight",
            "Measured_Weight",
            "Dwell_Time_Hours",
            "weight_diff",
            "weight_mismatch_pct",
            "value_per_weight",
            "Origin_Country",
            "Destination_Country",
            "Destination_Port",
            "Shipping_Line",
            "Trade_Regime",
            "route",
            "importer_activity",
            "weight_anomaly",
            "value_anomaly",
            "importer_anomaly"
        ]


# ==================================================
# PREDICT
# ==================================================

    def predict_dataframe(self, df):

        df = self.clean_data(df)

        df = self.feature_engineering(df)

        df = self.encode_features(df)

        X = df[self.get_features()]

        prob = self.model.predict_proba(X)[:, 1]

        df["Risk_Score"] = prob

        df["Risk_Level"] = np.where(df["Risk_Score"] > 0.4,
                                   "Critical", "Low")

        anomaly = self.iso.predict(X)

        df["ML_Anomaly"] = np.where(anomaly == -1, 1, 0)

        df["Explanation"] = df.apply(
            self.generate_explanation, axis=1
        )

        return df


# ==================================================
# EVALUATION
# ==================================================

    def evaluate(self, df):

        df["Risk"] = df["Clearance_Status"].apply(
            lambda x: 0 if str(x).strip().lower() in ("clear", "cleared") else 1
        )

        predictions = self.predict_dataframe(df)

        y_true = df["Risk"]

        y_pred = (predictions["Risk_Level"] == "Critical").astype(int)

        macro_f1 = f1_score(y_true, y_pred, average="macro")

        f1_critical = f1_score(y_true, y_pred, pos_label=1)

        recall_critical = recall_score(y_true, y_pred, pos_label=1)

        weighted_f1 = f1_score(y_true, y_pred, average="weighted")

        cm = confusion_matrix(y_true, y_pred)

        return {
            "Macro_F1": float(macro_f1),
            "F1_Critical": float(f1_critical),
            "Recall_Critical": float(recall_critical),
            "Weighted_F1": float(weighted_f1),
            "Confusion_Matrix": cm.tolist()
        }


# ==================================================
# EXPLANATION
# ==================================================

    def generate_explanation(self, row):

        reasons = []

        # Weight mismatch anomaly
        if row.get("weight_anomaly", 0) == 1:
            declared = row.get("Declared_Weight", 0)
            measured = row.get("Measured_Weight", 0)
            pct = row.get("weight_mismatch_pct", 0) * 100
            reasons.append(
                f"Weight mismatch: declared {declared:.0f}kg vs measured {measured:.0f}kg ({pct:.1f}% deviation)"
            )

        # Value anomaly
        if row.get("value_anomaly", 0) == 1:
            vpw = row.get("value_per_weight", 0)
            reasons.append(
                f"Unusual value-to-weight ratio ({vpw:.2f}) — exceeds 95th percentile threshold"
            )

        # Importer anomaly
        if row.get("importer_anomaly", 0) == 1:
            activity = row.get("importer_activity", 0)
            reasons.append(
                f"Low importer activity ({int(activity)} shipments) — below 5th percentile, potential shell entity"
            )

        # ML Isolation Forest anomaly
        if row.get("ML_Anomaly", 0) == 1:
            reasons.append(
                "Isolation Forest flagged abnormal feature pattern — multivariate outlier across all features"
            )

        # Dwell time concern
        dwell = row.get("Dwell_Time_Hours", 0)
        if dwell > 72:
            reasons.append(
                f"Extended dwell time ({dwell:.0f}h) — exceeds 72h threshold, possible inspection hold"
            )

        if not reasons:
            return "Normal shipment pattern — no anomalies detected"

        return "; ".join(reasons)


# ==================================================
# SAVE / LOAD
# ==================================================

    def save(self, path="risk_engine.pkl"):

        joblib.dump(self, path)

    @staticmethod
    def load(path="risk_engine.pkl"):

        return joblib.load(path)


# ==================================================
# WEBSITE PIPELINE FUNCTION
# ==================================================

def process_uploaded_file(csv_path, model_path="risk_engine.pkl"):

    engine = SmartContainerRiskEngine.load(model_path)

    df = pd.read_csv(csv_path)

    predictions = engine.predict_dataframe(df)

    metrics = engine.evaluate(df)

    return {
        "predictions": predictions.to_dict(orient="records"),
        "metrics": metrics
    }
