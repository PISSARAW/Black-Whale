"""Check the running proxy without printing Caddy configuration or addresses."""
import json
import sys


def check(config):
    logs = config['logging']['logs']
    servers = config['apps']['http']['servers'].values()
    names = {name for server in servers
             for name in server.get('logs', {}).get('logger_names', {}).get('exploreblackwhale.com', [])}
    for name in names:
        log = logs[name]
        if log.get('writer', {}).get('filename') != '/config/bw-robots/logs/traffic.json':
            continue
        fields = log['encoder']['fields']
        if (fields['network'] == dict(filter='ip_mask', ipv4_cidr=24, ipv6_cidr=48)
                and fields['route_hash']['filter'] == 'hash'
                and all(fields[key]['filter'] == 'delete' for key in ('request', 'resp_headers', 'user_id'))):
            return
    raise SystemExit('Missing or unsafe public crawler log')


if __name__ == '__main__':
    check(json.load(sys.stdin))
