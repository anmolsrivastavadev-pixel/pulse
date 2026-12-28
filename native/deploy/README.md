# Private Linux host example

The sample files are inactive. They assume a dedicated pulse user and group, the Linux x64 host at /opt/pulse/pulse-linux, and a systemd manager. The service creates /var/lib/pulse. It binds to loopback unless the operator changes PULSE_ENDPOINT in /etc/pulse/host.env. See OPERATIONS.md for prerequisites. Only deploy to a private test environment. Do not expose a new server to the internet.

The Prometheus example assumes a collector on the same machine. Place a read-only copy of the metrics token at /etc/prometheus/pulse.key, accessible to the collector only. For HTTPS, configure the collector with the matching certificate hostname, trusted CA and actual port. This example has not been run on a Linux host. No alerts are routed externally.
