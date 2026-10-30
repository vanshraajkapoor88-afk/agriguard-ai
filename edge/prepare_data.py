"""Download a reproducible, leaf-group-separated real PlantVillage subset.

One photograph per leaf group, 100/30/30 groups per class by default.
The existing synthetic dataset is never used by this pipeline.
"""
import argparse
from concurrent.futures import ThreadPoolExecutor
import hashlib
import io
import json
from pathlib import Path
import random
import time
import urllib.request
from urllib.parse import quote

from PIL import Image

CLASSES = {
    "Tomato___Early_blight": "tomato_early_blight",
    "Tomato___Late_blight": "tomato_late_blight",
    "Tomato___Spider_mites Two-spotted_spider_mite": "tomato_spider_mites",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus": "tomato_yellow_leaf_curl",
    "Tomato___healthy": "tomato_healthy",
}
SOURCE = "https://github.com/spMohanty/PlantVillage-Dataset"


def fetch(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "AgriGuard-reproducible-research"})
            return urllib.request.urlopen(req, timeout=60).read()
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)


def prepare(output, train=100, val=30, test=30):
    output = Path(output)
    if (output / "manifest.json").exists():
        restore(output, output / "manifest.json")
        return
    output.mkdir(parents=True, exist_ok=True)
    commit = json.loads(fetch("https://api.github.com/repos/spMohanty/PlantVillage-Dataset/commits/master"))["sha"]
    raw = f"https://raw.githubusercontent.com/spMohanty/PlantVillage-Dataset/{commit}"
    leaf_map = json.loads(fetch(raw + "/leaf-map.json"))
    leaf_map = {k.lower(): v for k, v in leaf_map.items()}
    jobs = []
    directories = json.loads(fetch(f"https://api.github.com/repos/spMohanty/PlantVillage-Dataset/contents/raw/color?ref={commit}"))
    directory_shas = {d["name"]: d["sha"] for d in directories}
    for folder, class_id in CLASSES.items():
        listing = json.loads(fetch(f"https://api.github.com/repos/spMohanty/PlantVillage-Dataset/git/trees/{directory_shas[folder]}"))["tree"]
        groups = {}
        skipped = 0
        for entry in listing:
            name = entry["path"]
            key = Path(name.split("___", 1)[-1]).stem.lower()
            ids = leaf_map.get(key)
            if not ids or len(ids) != 1:
                skipped += 1
                continue  # Do not guess a group when provenance is ambiguous.
            groups.setdefault(ids[0], []).append(name)
        keys = sorted(groups)
        random.Random(33).shuffle(keys)
        if len(keys) < train + val + test:
            raise ValueError(f"Only {len(keys)} mapped leaf groups for {folder}")
        start = 0
        for split, count in [("train", train), ("val", val), ("test", test)]:
            (output / split / class_id).mkdir(parents=True, exist_ok=True)
            for group in keys[start:start + count]:
                name = sorted(groups[group])[0]
                url = raw + "/raw/color/" + quote(folder) + "/" + quote(name)
                jobs.append({"split": split, "class_id": class_id, "leaf_group": group, "source_url": url, "name": name})
            start += count
        print(folder, "mapped groups:", len(keys), "unmapped:", skipped, flush=True)

    def download(job):
        path = output / job["split"] / job["class_id"] / job["name"]
        data = path.read_bytes() if path.exists() else fetch(job["source_url"])
        image = Image.open(io.BytesIO(data)).convert("RGB")
        job["pixel_sha256"] = hashlib.sha256(image.tobytes()).hexdigest()
        job["sha256"] = hashlib.sha256(data).hexdigest()
        job["relative_path"] = str(path.relative_to(output)).replace("\\", "/")
        path.write_bytes(data)
        return job

    with ThreadPoolExecutor(max_workers=12) as pool:
        records = []
        for i, record in enumerate(pool.map(download, jobs), 1):
            records.append(record)
            if i % 100 == 0:
                print(f"Downloaded {i}/{len(jobs)}", flush=True)
    hashes = {}
    for r in records:
        old_split = hashes.setdefault(r["pixel_sha256"], r["split"])
        if old_split != r["split"]:
            raise ValueError("Identical decoded image pixels across splits; refusing training")
    manifest = {"source": SOURCE, "source_commit": commit, "seed": 33,
                "sampling": "one image per mapped leaf group; unknown/ambiguous groups excluded",
                "citation": "Mohanty, Hughes and Salathe (2016), doi:10.3389/fpls.2016.01419",
                "limitation": "Controlled-background leaf photos; this subset does not establish field performance.",
                "classes": sorted(CLASSES.values()), "records": records}
    (output / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("Prepared", len(records), "real images with no cross-split leaf groups or exact pixel duplicates", flush=True)


def restore(output, manifest_path):
    """Restore the exact pinned subset distributed with the model bundle."""
    output = Path(output).resolve()
    manifest = json.loads(Path(manifest_path).read_text(encoding="utf-8"))
    output.mkdir(parents=True, exist_ok=True)
    def restore_one(record):
        target = (output / record["relative_path"]).resolve()
        if not target.is_relative_to(output):
            raise ValueError("Manifest path escapes the dataset directory")
        url = record["source_url"]
        if not url.startswith("https://raw.githubusercontent.com/spMohanty/PlantVillage-Dataset/"):
            raise ValueError("Unexpected dataset source")
        data = target.read_bytes() if target.exists() else fetch(url)
        if hashlib.sha256(data).hexdigest() != record["sha256"]:
            raise ValueError(f"Image checksum mismatch: {record['relative_path']}")
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists(): target.write_bytes(data)
    with ThreadPoolExecutor(max_workers=12) as pool:
        list(pool.map(restore_one, manifest["records"]))
    (output / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print("Restored/verified exact pinned dataset:", len(manifest["records"]), "images", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--output", default="edge/data")
    p.add_argument("--train", type=int, default=100)
    p.add_argument("--val", type=int, default=30)
    p.add_argument("--test", type=int, default=30)
    p.add_argument("--manifest", help="Restore the exact images and split recorded in a model bundle")
    a = p.parse_args()
    if a.manifest:
        restore(a.output, a.manifest)
    else:
        prepare(a.output, a.train, a.val, a.test)
