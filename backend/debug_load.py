from services import prediction_service
print("Calling load_model...")
prediction_service.load_model()
print("Model trained:", prediction_service.model_trained)
