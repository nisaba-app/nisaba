# The stock OWASP image runs its entrypoint as UID 101 (nginx).
# Bake template in to ensure that the default.conf.template is owned by nginx.
FROM owasp/modsecurity-crs:4.25.2-nginx-202611160811-lts

COPY --chown=nginx:nginx default.conf.template /etc/nginx/templates/conf.d/default.conf.template
COPY --chown=nginx:nginx ./modsecurity/REQUEST-900-EXCLUSION-RULES-BEFORE-CRS.conf /etc/modsecurity.d/owasp-crs/rules/REQUEST-900-EXCLUSION-RULES-BEFORE-CRS.conf
