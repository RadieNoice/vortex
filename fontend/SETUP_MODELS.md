# Face-API Models Setup

## ⚠️ IMPORTANT: Required Setup Before Running the App

The face recognition functionality requires face-api.js model files to be placed in the `public/models/` directory.

### Step 1: Create the Models Directory

```bash
mkdir public
mkdir public\models
```

### Step 2: Download the Required Models

You need to download these 3 model files from the face-api.js repository:

**Option A: Download from Official Repository**

Visit: https://github.com/vladmandic/face-api/tree/master/model

Download these model folders and place them in `public/models/`:

1. `ssd_mobilenetv1` → All files from this folder
2. `face_landmark_68` → All files from this folder
3. `face_recognition` → All files from this folder

**Option B: Use NPM Package (Alternative)**

```bash
npm install @vladmandic/face-api
```

Then copy model files from:

```
node_modules/@vladmandic/face-api/model/
```

to:

```
public/models/
```

### Step 3: Verify Your Directory Structure

After setup, your project should look like this:

```
fontend/
├── public/
│   └── models/
│       ├── ssd_mobilenetv1_model-shard1
│       ├── ssd_mobilenetv1_model-shard2
│       ├── ssd_mobilenetv1_model-weights_manifest.json
│       ├── face_landmark_68_model-shard1
│       ├── face_landmark_68_model-weights_manifest.json
│       ├── face_recognition_model-shard1
│       ├── face_recognition_model-shard2
│       └── face_recognition_model-weights_manifest.json
├── src/
├── package.json
└── ...
```

### Step 4: Run the Application

```bash
npm run dev
```

### Troubleshooting

**Error: "Unexpected token '<', '<!doctype ...' is not valid JSON"**

- This means the models folder is missing or incorrectly placed
- Ensure models are in `public/models/` not `src/models/`

**Error: "SsdMobilenetv1 - load model before inference"**

- Wait for models to fully load before clicking capture
- Check browser console for loading errors
- Verify all model files are present

**Error: "Failed to fetch"**

- Check that the dev server is running
- Verify models are accessible at `http://localhost:5173/models/`
- Try accessing `http://localhost:5173/models/ssd_mobilenetv1_model-weights_manifest.json` directly

### Quick Copy Command (Windows PowerShell)

If you have the models in a different location:

```powershell
# Create directory
New-Item -ItemType Directory -Force -Path "public\models"

# Copy from node_modules (if installed)
Copy-Item "node_modules\@vladmandic\face-api\model\*" -Destination "public\models\" -Recurse -Force
```

### Quick Copy Command (Linux/Mac)

```bash
# Create directory
mkdir -p public/models

# Copy from node_modules (if installed)
cp -r node_modules/@vladmandic/face-api/model/* public/models/
```
