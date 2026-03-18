import io
import pandas as pd


def smart_read_file(file_or_path):
    """Try CSV first, then Excel. Handles ambiguous extensions like .csv.xls."""
    if isinstance(file_or_path, str):
        try:
            return pd.read_csv(file_or_path)
        except Exception:
            pass
        try:
            return pd.read_excel(file_or_path)
        except Exception:
            pass
        raise ValueError(f"Could not read file: {file_or_path}")

    # Uploaded file bytes
    raw = file_or_path
    if hasattr(raw, "read"):
        raw = raw.read()

    try:
        return pd.read_csv(io.BytesIO(raw))
    except Exception:
        pass
    try:
        return pd.read_excel(io.BytesIO(raw))
    except Exception:
        pass
    raise ValueError("Could not parse file as CSV or Excel.")
