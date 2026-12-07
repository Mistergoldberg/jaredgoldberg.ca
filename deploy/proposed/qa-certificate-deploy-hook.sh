#!/bin/sh
# Existing Certbot renewal service; act only for this QA certificate.
case " ${RENEWED_DOMAINS:-} " in
  *" qa.jaredgoldberg.ca "*) /usr/sbin/nginx -t && /usr/bin/systemctl reload nginx ;;
  *) exit 0 ;;
esac
