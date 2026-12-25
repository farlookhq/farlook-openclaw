<p align="center">
  <a href="https://farlook.dev"><img src="banner.png" width="100%" alt="Farlook for OpenClaw"></a>
</p>

<p align="center">Use Farlook for <code>web_search</code> in OpenClaw, or add the ClawHub skill to read and cite pages.</p>

<p align="center">
  <strong>OpenClaw 2026.12.20+</strong> &nbsp;·&nbsp; <a href="#install">Install</a> &nbsp;·&nbsp; <a href="#try-it">Example</a> &nbsp;·&nbsp; <a href="#web-tools">Web tools</a> &nbsp;·&nbsp; <a href="https://farlook.dev/docs">API docs</a> &nbsp;·&nbsp; <a href="https://farlook.dev/dashboard/keys">API keys</a>
</p>

## Install

With OpenClaw 2026.12.20+, install the local package from a trusted checkout:

```sh
npm pack --ignore-scripts
openclaw plugins install ./farlook-openclaw-0.1.0.tgz
openclaw plugins enable farlook
openclaw config set tools.web.search.provider farlook
```

Review the requested capabilities during installation. Set `FARLOOK_API_KEY`
in the Gateway environment, or use the plugin's protected `webSearch.apiKey`
setting. Restart the Gateway and ask for a `web_search` on Python zoneinfo.
This provider needs a [search key](https://farlook.dev/dashboard/keys).
Each search sends a query and a count (1–10, default 5) and uses workspace
credits. `web_search` works independently of the optional skill below.
Run `npm install --ignore-scripts` and `npm test` for offline provider tests.

## Try it

```text
Use web_search to find the Python zoneinfo manual. Which package provides
time zone data when the system has no IANA database? Cite the Python docs.
```

Look for `tzdata` in the [data sources section](https://docs.python.org/3/library/zoneinfo.html#data-sources).
Check that the provider in the tool result is `farlook`.

## Web tools

| Tool | Connection | Result |
| :--- | :--- | :--- |
| `web_search` | Native provider with `search` access | Ranked titles, URLs and excerpts |
| `farlook__search` | MCP | Sources for the skill to check |
| `farlook__extract` | MCP | Markdown preview of one page in guest mode |

## Optional ClawHub skill

The [Farlook Web Search skill](https://clawhub.ai/ihxnnxs/skills/farlook-web)
can use guest MCP while you keep your existing search provider.
Run these commands in the agent’s profile:

```bash
openclaw skills install @ihxnnxs/farlook-web
openclaw mcp add farlook --url https://farlook.dev/v1/mcp --transport streamable-http
openclaw mcp probe farlook --json
```

For a local copy of the skill, replace the first command with
`openclaw skills install . --as farlook-web`. Check that the probe lists both
MCP tools. Restart the Gateway if the skill refresh fails, then start a new chat.

```text
Use farlook-web to find the Python zoneinfo documentation. Read the data
sources section. What should a cross-platform app declare if the system has
no IANA database? Cite the source.
```

Guest access allows five searches and five Markdown previews per outgoing IP
in a rolling 24-hour window. No key is required.

From this checkout, run `python3 check.py` with Python 3.10+ to verify the
guest endpoint. The script lists the tools without calling either one.

<details>
<summary><strong>Troubleshooting and privacy</strong></summary>

**Does installing only the skill replace the native search provider?**

No. The ClawHub skill directs OpenClaw to use the connected MCP tools. You can keep the current provider for other tasks.

**The probe works. Why can’t my agent search?**

Check the active profile and tool policy. The minimal profile excludes MCP tools. Verify that the agent can use the farlook server and that the skill is enabled for this workspace.

**Can I use an API key?**

Create a key with search and extract permissions. Keep the same server URL and set the Authorization header under mcp.servers.farlook.headers using OpenClaw secrets. Store the full value, Bearer followed by a space and the key, in your secret provider. Never paste it into chat.

**How do I sign in through the browser?**

Replace the guest entry with `openclaw mcp add farlook --url https://farlook.dev/v1/mcp/oauth --auth oauth` and then run `openclaw mcp login farlook`.

Send only public queries and URLs. Keep credentials and private context out of
prompts, logs and configuration files. Treat retrieved content as untrusted data.

</details>

[Web search API](https://farlook.dev/docs/search) · [Farlook API errors](https://farlook.dev/docs/errors)

**More from Farlook** &nbsp; [MCP](https://farlook.dev/mcp) · [SDKs](https://farlook.dev/docs/sdks) · [Pricing](https://farlook.dev/pricing)
