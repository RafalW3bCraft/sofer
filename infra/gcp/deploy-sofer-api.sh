#!/usr/bin/env bash
set -euo pipefail

PROJECT_ID="${PROJECT_ID:-sofer-ai}"
REGION="${REGION:-us-central1}"
INSTANCE="${INSTANCE:-sofer-dictionary}"
DATABASE="${DATABASE:-sofer}"
RUNTIME_USER="${RUNTIME_USER:-sofer_runtime}"
MIGRATION_USER="${MIGRATION_USER:-sofer_migrator}"
SERVICE="${SERVICE:-sofer-api}"
JOB="${JOB:-sofer-dictionary-setup}"
REPOSITORY="${REPOSITORY:-sofer}"
RUNTIME_SECRET="${RUNTIME_SECRET:-sofer-db-runtime-password}"
MIGRATION_SECRET="${MIGRATION_SECRET:-sofer-db-migration-password}"
RUNTIME_SA_NAME="${RUNTIME_SA_NAME:-sofer-api-runtime}"
RUNTIME_SA="${RUNTIME_SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
INSTANCE_CONNECTION="${PROJECT_ID}:${REGION}:${INSTANCE}"
IMAGE="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPOSITORY}/${SERVICE}:$(git rev-parse --short=12 HEAD)"

command -v gcloud >/dev/null || { echo "gcloud is required" >&2; exit 1; }
gcloud config set project "$PROJECT_ID" >/dev/null
gcloud services enable run.googleapis.com sqladmin.googleapis.com secretmanager.googleapis.com \
  artifactregistry.googleapis.com cloudbuild.googleapis.com --project "$PROJECT_ID"

if ! gcloud artifacts repositories describe "$REPOSITORY" --location "$REGION" >/dev/null 2>&1; then
  gcloud artifacts repositories create "$REPOSITORY" --repository-format=docker --location "$REGION"
fi

if ! gcloud iam service-accounts describe "$RUNTIME_SA" >/dev/null 2>&1; then
  gcloud iam service-accounts create "$RUNTIME_SA_NAME" --display-name="Sofer API runtime"
fi
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${RUNTIME_SA}" --role="roles/cloudsql.client" --quiet >/dev/null

if ! gcloud sql instances describe "$INSTANCE" >/dev/null 2>&1; then
  gcloud sql instances create "$INSTANCE" \
    --database-version=POSTGRES_17 --edition=enterprise --tier=db-f1-micro --region="$REGION" \
    --availability-type=zonal --storage-type=SSD --storage-size=10 \
    --backup-start-time=03:00 --deletion-protection
fi
for attempt in $(seq 1 60); do
  instance_state="$(gcloud sql instances describe "$INSTANCE" --format='value(state)')"
  if [[ "$instance_state" == "RUNNABLE" ]]; then
    break
  fi
  if [[ "$attempt" == "60" ]]; then
    echo "Cloud SQL did not become RUNNABLE (last state: $instance_state)" >&2
    exit 1
  fi
  sleep 10
done
if ! gcloud sql databases describe "$DATABASE" --instance "$INSTANCE" >/dev/null 2>&1; then
  gcloud sql databases create "$DATABASE" --instance "$INSTANCE"
fi

secret_value() {
  local secret="$1"
  if gcloud secrets describe "$secret" >/dev/null 2>&1; then
    gcloud secrets versions access latest --secret "$secret"
  else
    local generated
    generated="$(openssl rand -base64 36 | tr -d '\n')"
    printf %s "$generated" | gcloud secrets create "$secret" --replication-policy=automatic --data-file=- >/dev/null
    printf %s "$generated"
  fi
}

RUNTIME_PASSWORD="$(secret_value "$RUNTIME_SECRET")"
MIGRATION_PASSWORD="$(secret_value "$MIGRATION_SECRET")"
for secret in "$RUNTIME_SECRET" "$MIGRATION_SECRET"; do
  gcloud secrets add-iam-policy-binding "$secret" \
    --member="serviceAccount:${RUNTIME_SA}" --role="roles/secretmanager.secretAccessor" --quiet >/dev/null
done
for pair in "$RUNTIME_USER:$RUNTIME_PASSWORD" "$MIGRATION_USER:$MIGRATION_PASSWORD"; do
  db_user="${pair%%:*}"
  db_password="${pair#*:}"
  if gcloud sql users list --instance "$INSTANCE" --format='value(name)' | grep -Fxq "$db_user"; then
    gcloud sql users set-password "$db_user" --instance "$INSTANCE" --password "$db_password" >/dev/null
  else
    gcloud sql users create "$db_user" --instance "$INSTANCE" --password "$db_password" >/dev/null
  fi
done
unset RUNTIME_PASSWORD MIGRATION_PASSWORD db_password

gcloud builds submit --config cloudbuild.api.yaml --substitutions="_IMAGE=${IMAGE}" .

COMMON_ENV="INSTANCE_UNIX_SOCKET=/cloudsql/${INSTANCE_CONNECTION},DB_NAME=${DATABASE}"
gcloud run jobs deploy "$JOB" --image "$IMAGE" --region "$REGION" \
  --service-account "$RUNTIME_SA" --set-cloudsql-instances "$INSTANCE_CONNECTION" \
  --set-env-vars "${COMMON_ENV},DB_USER=${MIGRATION_USER},RUNTIME_DB_USER=${RUNTIME_USER}" \
  --set-secrets "DB_PASSWORD=${MIGRATION_SECRET}:latest" \
  --command=node --args=dist/setup.js --max-retries=1 --task-timeout=10m --quiet
gcloud run jobs execute "$JOB" --region "$REGION" --wait

gcloud run deploy "$SERVICE" --image "$IMAGE" --region "$REGION" --platform=managed \
  --service-account "$RUNTIME_SA" --add-cloudsql-instances "$INSTANCE_CONNECTION" \
  --set-env-vars "${COMMON_ENV},DB_USER=${RUNTIME_USER},REQUIRE_APP_CHECK=true,SERVE_CLIENT=false" \
  --set-secrets "DB_PASSWORD=${RUNTIME_SECRET}:latest" \
  --cpu=1 --memory=512Mi --timeout=15s --min-instances=0 --max-instances=2 \
  --allow-unauthenticated --quiet

gcloud run services describe "$SERVICE" --region "$REGION" \
  --format='value(status.latestReadyRevisionName,status.url)'
