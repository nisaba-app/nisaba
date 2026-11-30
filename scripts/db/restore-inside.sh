#!/bin/sh
# Runs INSIDE the database container. Clear restore from a plain-SQL dump read
# on stdin:
#   1. terminate clients + DROP DATABASE ... WITH (FORCE)   (PG13+; repo = pg19)
#   2. CREATE DATABASE ... OWNER <app role>
#   3. replay dump with psql -v ON_ERROR_STOP=1 (abort on first error)
#
# Credentials come from the container's mounted secret files (see
# backup-inside.sh). \"...\" quotes identifiers; backup/db names are simple.
set -eu

db_user=$(cat "$POSTGRES_USER_FILE")
db_name=$(cat "$POSTGRES_DB_FILE")
port=${POSTGRES_PORT:-5432}

psql -v ON_ERROR_STOP=1 -w -p "$port" -U "$db_user" -d postgres \
	-c "DROP DATABASE IF EXISTS \"$db_name\" WITH (FORCE);"

psql -v ON_ERROR_STOP=1 -w -p "$port" -U "$db_user" -d postgres \
	-c "CREATE DATABASE \"$db_name\" OWNER \"$db_user\";"

exec psql -v ON_ERROR_STOP=1 -w -p "$port" -U "$db_user" -d "$db_name"
