import io
from fastapi import APIRouter, UploadFile, File
from fastapi.responses import JSONResponse, StreamingResponse
from services import prediction_service

router = APIRouter(prefix="/api")


@router.get("/status")
async def status():
    ready = prediction_service.is_ready()
    return {
        "trained": ready,
        "message": "Model is ready" if ready else "Model not trained yet",
    }


@router.get("/metrics")
async def metrics():
    """Return cached model evaluation metrics (accuracy, F1, precision, recall, confusion matrix, ROC, PR)."""
    m = prediction_service.get_metrics()
    if m is None:
        return JSONResponse({"error": "No metrics available yet."}, status_code=400)
    return m


@router.post("/upload")
async def upload(file: UploadFile = File(...)):
    """Upload dataset CSV and run predictions — alias for /predict."""
    return await predict(file)


@router.post("/predict")
async def predict(file: UploadFile = File(...)):
    """Accept CSV/Excel file and return risk predictions for ALL rows."""
    if not prediction_service.is_ready():
        return JSONResponse(
            {"error": "Model not trained yet. Please wait for auto-training."},
            status_code=400,
        )

    try:
        from utils.file_utils import smart_read_file

        contents = await file.read()
        df = smart_read_file(contents)
        result = prediction_service.predict_dataframe(df)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": str(e)}, status_code=500)


@router.post("/predict-single")
async def predict_single(data: dict):
    """Accept single container JSON and return risk prediction."""
    if not prediction_service.is_ready():
        return JSONResponse(
            {"error": "Model not trained yet."},
            status_code=400,
        )

    try:
        result = prediction_service.predict_single_container(data)
        return result
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse({"error": str(e)}, status_code=500)


@router.get("/download")
async def download():
    """Download last prediction results as CSV — alias for /download-predictions."""
    return await download_predictions()


@router.get("/download-predictions")
async def download_predictions():
    """Download last prediction results as CSV."""
    csv_bytes = prediction_service.export_predictions_csv()
    if csv_bytes is None:
        return JSONResponse({"error": "No results to download"}, status_code=400)

    return StreamingResponse(
        io.BytesIO(csv_bytes),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=predictions.csv"},
    )


@router.get("/sample")
async def sample_file():
    """Serve a sample CSV for users to download."""
    sample_data = """Container_ID,Origin_Country,Destination_Country,Destination_Port,Shipping_Line,Trade_Regime (Import / Export / Transit),Declared_Value,Declared_Weight,Measured_Weight,Dwell_Time_Hours,Importer_ID,Clearance_Status
CONT001,China,USA,Los Angeles,COSCO,Import,50000,1200,1350,48,IMP_001,Detained
CONT002,Germany,UK,Southampton,Maersk,Import,35000,800,810,24,IMP_002,Clear
CONT003,India,UAE,Dubai,MSC,Export,12000,500,650,72,IMP_003,Detained
CONT004,Brazil,France,Le Havre,CMA CGM,Transit,8000,300,305,12,IMP_004,Clear
CONT005,Japan,Canada,Vancouver,Evergreen,Import,95000,2100,2080,36,IMP_005,Clear
CONT006,Mexico,USA,Houston,Hapag-Lloyd,Import,15000,400,580,96,IMP_006,Detained
CONT007,South Korea,Netherlands,Rotterdam,Yang Ming,Transit,62000,1500,1520,18,IMP_007,Clear
CONT008,Australia,Singapore,Singapore,PIL,Export,28000,700,690,30,IMP_008,Clear
CONT009,Nigeria,UK,Felixstowe,ONE,Import,5000,200,380,120,IMP_009,Detained
CONT010,Thailand,USA,Long Beach,OOCL,Import,42000,1000,1010,42,IMP_010,Clear
"""
    return StreamingResponse(
        io.BytesIO(sample_data.encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=sample_shipment_data.csv"},
    )
