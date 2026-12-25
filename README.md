<p align="center">
  <a href="https://farlook.dev"><img src="banner.png" width="100%" alt="Farlook for OpenClaw"></a>
</p>

<p align="center">Use Farlook for <code>web_search</code> in OpenClaw, or add the ClawHub skill to read and cite pages.</p>

<p align="center">
  <strong>OpenClaw 2026.12.20+</strong> &nbsp;·&nbsp; <a href="#install">Install</a> &nbsp;·&nbsp; <a href="#try-it">Example</a> &nbsp;·&nbsp; <a href="#web-tools">Web tools</a> &nbsp;·&nbsp; <a href="API.md">21 operations</a> &nbsp;·&nbsp; <a href="https://farlook.dev/docs">API docs</a> &nbsp;·&nbsp; <a href="https://farlook.dev/dashboard/keys">API keys</a>
</p>

## Install

Review [@farlook/openclaw on npm](https://www.npmjs.com/package/@farlook/openclaw)
and its requested capabilities first. See the [setup guide](https://farlook.dev/integrations/openclaw)
and [privacy policy](https://farlook.dev/privacy). The command accepts those capabilities
and `--force` can replace an existing copy of the plugin.

```sh
openclaw plugins install npm:@farlook/openclaw --accept-capabilities --force
```

Set `FARLOOK_API_KEY` in the Gateway
environment or save a [scoped key](https://farlook.dev/dashboard/keys) in the
protected `webSearch.apiKey` setting. Select Farlook as the web search
provider and restart the Gateway. Each native search returns 1–10 results
(default 5) and uses workspace credits.

## Try it

```text
Use web_search to find the Python zoneinfo manual. Which package provides
time zone data when the system has no IANA database? Cite the Python docs.
```

Look for `tzdata` in the [data sources section](https://docs.python.org/3/library/zoneinfo.html#data-sources).
Check that the provider in the tool result is `farlook`.

## Web tools

The plugin also registers [21 optional tools](API.md). To start a site map
and read the result, add `farlook_map` and `farlook_job` to the agent’s
`tools.alsoAllow`. The ClawHub skill is only needed for the MCP example.

| Tool | Connection | Result |
| :--- | :--- | :--- |
| `web_search` | Native provider with `search` access | Ranked titles, URLs and excerpts |
| `farlook__search` | MCP | Sources for the skill to check |
| `farlook__extract` | MCP | Markdown preview of one page in guest mode |

## Optional ClawHub skill

The [Farlook Web Search skill](https://clawhub.ai/ihxnnxs/skills/farlook-web)
can use guest MCP while you keep your existing search provider.
For an agent already connected to the Farlook MCP server, install the skill:

```bash
openclaw skills install @ihxnnxs/farlook-web
```

For a new connection, add `https://farlook.dev/v1/mcp` as the Streamable HTTP server named `farlook`. Check that both MCP tools appear in the agent’s profile.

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
<summary><strong>Developer setup and tests</strong></summary>

The [GitHub release](https://github.com/farlookhq/farlook-openclaw/releases/latest)
includes the npm archive for offline inspection.

With OpenClaw 2026.12.20+ you can also install directly from the source
directory using `openclaw plugins install . --accept-capabilities --force`. If the plugin was disabled,
run `openclaw plugins enable farlook`. To select the search provider via CLI,
use `openclaw config set tools.web.search.provider farlook`.

```sh
npm install --ignore-scripts
npm test
npm pack --ignore-scripts
```

</details>

<details>
<summary><strong>Troubleshooting and privacy</strong></summary>

**Does installing only the skill replace the native search provider?**

No. The ClawHub skill directs OpenClaw to use the connected MCP tools. You can keep the current provider for other tasks.

**Why does OpenClaw show a provenance warning for ClawHub?**

The [Farlook plugin](https://clawhub.ai/farlook/plugins/farlook) is a community
package. OpenClaw 2026.12.20 can report `provenance-invalid` for community
installs from ClawHub. Check the source and version before enabling it.
The install command above uses npm.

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
