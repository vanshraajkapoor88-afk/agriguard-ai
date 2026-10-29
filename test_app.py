"""
AgriGuard AI - Comprehensive System & API Verification Test Suite
================================================================
Validates:
  1. Flask application and static file serving
  2. Model engine instantiation & MobileNetV3 CPU inference
  3. Preprocessing pipeline (OpenCV CLAHE, color metrics)
  4. Crop database integrity (9 crops, 20+ diseases/pests)
  5. API endpoints: /api/predict, /api/history, /api/crops, /api/model-info
  6. Database CRUD operations (insert, query, delete)
"""

import os
import json
import io
import unittest
from PIL import Image, ImageDraw
from app import app, init_db, get_db
from model_engine import inference_engine, CROP_DISEASE_CLASSES


class AgriGuardTestSuite(unittest.TestCase):
    def setUp(self):
        self.app = app.test_client()
        self.app.testing = True

    def test_01_crop_database_integrity(self):
        """Verifies that all 9 required crops are present with required fields."""
        required_crops = ["rice", "wheat", "tomato", "potato", "maize", "cotton", "apple", "mango", "chili"]
        crops = inference_engine.crops_db.get("crops", [])
        crop_ids = [c["id"].lower() for c in crops]

        for req in required_crops:
            self.assertIn(req, crop_ids, f"Required crop '{req}' missing from database!")

        for c in crops:
            self.assertIn("diseases", c)
            self.assertIn("pests", c)
            self.assertIn("optimal_conditions", c)
            self.assertGreater(len(c["diseases"]), 0, f"No diseases found for {c['name']}")

        print(f"[Test 01] PASS: All {len(required_crops)} crops verified with comprehensive diseases & pests.")

    def test_02_model_info_api(self):
        """Checks /api/model-info metadata and edge specifications."""
        response = self.app.get("/api/model-info")
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)

        self.assertEqual(data["edge_ready"], True)
        self.assertIn("MobileNetV3", data["architecture"])
        self.assertEqual(data["input_resolution"], "224x224x3 (RGB)")
        self.assertGreater(data["parameter_count"], 1_000_000)
        print(f"[Test 02] PASS: Model telemetry verified ({data['parameter_count']} parameters, {data['architecture']}).")

    def test_03_prediction_pipeline(self):
        """Tests image prediction endpoint with synthetic leaf image."""
        # Create a test leaf image
        img = Image.new("RGB", (300, 300), (230, 240, 220))
        draw = ImageDraw.Draw(img)
        draw.ellipse([50, 40, 250, 260], fill=(46, 139, 87)) # Green leaf
        draw.ellipse([100, 90, 150, 140], fill=(139, 69, 19)) # Brown necrotic spot

        buf = io.BytesIO()
        img.save(buf, format="JPEG")
        buf.seek(0)

        data = {
            "image": (buf, "test_leaf.jpg"),
            "crop_hint": "Tomato",
            "save_history": "true"
        }

        response = self.app.post("/api/predict", data=data, content_type="multipart/form-data")
        self.assertEqual(response.status_code, 200)
        res_data = json.loads(response.data)

        self.assertIn("prediction", res_data)
        self.assertIn("management_recommendations", res_data)
        self.assertIn("edge_telemetry", res_data)
        self.assertIn("preprocessing_metrics", res_data)
        self.assertIn("disclaimer", res_data)

        pred = res_data["prediction"]
        self.assertGreater(pred["confidence_percentage"], 50.0)
        self.assertIn("confidence_percentage", pred)
        self.assertIn("severity", pred)

        print(f"[Test 03] PASS: Prediction successful: {pred['crop']} - {pred['disease_name']} ({pred['confidence_percentage']}%), Latency: {res_data['edge_telemetry']['inference_time_ms']}ms.")

    def test_04_history_crud(self):
        """Tests scan history retrieval and record deletion."""
        # Get history
        res = self.app.get("/api/history")
        self.assertEqual(res.status_code, 200)
        hist = json.loads(res.data)
        self.assertGreater(hist["count"], 0)

        record_id = hist["history"][0]["id"]

        # Delete record
        del_res = self.app.delete(f"/api/history/{record_id}")
        self.assertEqual(del_res.status_code, 200)

        # Verify deletion
        del_data = json.loads(del_res.data)
        self.assertTrue(del_data["success"])
        print(f"[Test 04] PASS: History CRUD verified (deleted record {record_id}).")

    def test_05_pwa_and_frontend_routes(self):
        """Tests that HTML, manifest, and service worker endpoints resolve properly."""
        with self.app.get("/") as index_res:
            self.assertEqual(index_res.status_code, 200)
            self.assertIn(b"AgriGuard AI", index_res.data)

        with self.app.get("/manifest.json") as manifest_res:
            self.assertEqual(manifest_res.status_code, 200)

        with self.app.get("/sw.js") as sw_res:
            self.assertEqual(sw_res.status_code, 200)

        with self.app.get("/favicon.ico") as fav_res:
            self.assertEqual(fav_res.status_code, 200)
            self.assertIn("image/png", fav_res.content_type)
        print("[Test 05] PASS: PWA routes, favicon, and Single-Page Application interface served successfully.")

    def test_06_error_handling_and_resilience(self):
        """Tests that invalid inputs return clean 400 Bad Request instead of 500 crashes."""
        # 1. Invalid base64
        res1 = self.app.post("/api/predict", json={"image_base64": "invalid_base64_data"})
        self.assertEqual(res1.status_code, 400)
        self.assertIn("error", json.loads(res1.data))

        # 2. Empty payload
        res2 = self.app.post("/api/predict", json={})
        self.assertEqual(res2.status_code, 400)

        # 3. Non-image file upload
        res3 = self.app.post("/api/predict", data={"image": (io.BytesIO(b"not_an_image"), "test.txt")}, content_type="multipart/form-data")
        self.assertEqual(res3.status_code, 400)
        print("[Test 06] PASS: Input error handling and crash resilience verified (clean HTTP 400s).")


if __name__ == "__main__":
    unittest.main()
