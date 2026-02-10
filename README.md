# Deno example link shortener

Taken from the deno tutorial:
https://docs.deno.com/examples/simple_api_tutorial/

## Run the server

Assuming deno is correctly set up in the cli:

- `deno install` <= install dependencies
- `deno task dev:serve` <= start the server on port 8000

You can create url redirects by POSTing to the server

For example:

```bash
curl --header "Content-Type: application/json" \
  --request POST \
  --data '{"url":"https://docs.deno.com/","slug":"denodocs"}' \
  http://localhost:8000/
```

This will create a redirect from http://localhost:8000/denodocs which sends the
user to https://docs.deno.com/.

You can then navigate to localhost:8000/denodocs to see the redirect.

or run a verbose curl:

```bash
curl -v http://localhost:8000/denodocs


* Host localhost:8000 was resolved.
* IPv6: ::1
* IPv4: 127.0.0.1
*   Trying [::1]:8000...
* connect to ::1 port 8000 from ::1 port 50691 failed: Connection refused
*   Trying 127.0.0.1:8000...
* Connected to localhost (127.0.0.1) port 8000
> GET /denodocs HTTP/1.1 <-- GET HERE
> Host: localhost:8000
> User-Agent: curl/8.7.1
> Accept: */*
>
* Request completely sent off
< HTTP/1.1 301 Moved Permanently <--REDIRECT
< location: https://docs.deno.com/ <-- LOCATION
< content-length: 0
< date: Tue, 10 Feb 2026 03:39:59 GMT
<
* Connection #0 to host localhost left intact
```
