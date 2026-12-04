export class MCPClient {
  private url: string;
  private id = 0;

  constructor(url: string) {
    this.url = url;
  }

  async request(method: string, params?: any): Promise<any> {
    const id = ++this.id;
    const res = await fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.MCP_SECRET || ''}` },
      body: JSON.stringify({ jsonrpc: '2.0', id, method, params })
    });
    if (res.status === 401) throw new Error('Serveur MCP : accès refusé, vérifiez la variable MCP_SECRET');
    const json: any = await res.json();
    if (json.error) throw new Error(json.error.message || 'MCP error');
    return json.result;
  }

  async listTools(): Promise<any[]> {
    const result = await this.request('tools/list');
    return result.tools;
  }

  async callTool(name: string, args: any): Promise<any> {
    return this.request('tools/call', { name, arguments: args });
  }
}
