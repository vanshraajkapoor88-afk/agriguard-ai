#!/usr/bin/env bash
set -euo pipefail
repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
venv_path="${AGRIGUARD_VENV:-$repo_root/../training-venv}"
export TF_USE_LEGACY_KERAS=1
export TF_CPP_MIN_LOG_LEVEL=1
export PYTHONDONTWRITEBYTECODE=1
export LD_LIBRARY_PATH="/usr/lib/wsl/lib:${LD_LIBRARY_PATH:-}"
for lib_dir in "$venv_path"/lib/python*/site-packages/nvidia/*/lib; do
  export LD_LIBRARY_PATH="$lib_dir:$LD_LIBRARY_PATH"
done
for nvcc_dir in "$venv_path"/lib/python*/site-packages/nvidia/cuda_nvcc; do
  export PATH="$nvcc_dir/bin:$PATH"
  export XLA_FLAGS="--xla_gpu_cuda_data_dir=$nvcc_dir"
done
cd "$repo_root"
exec "$venv_path/bin/python" -u edge/train_export.py --require-gpu "$@"
