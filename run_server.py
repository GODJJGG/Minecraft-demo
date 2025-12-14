import http.server
import socketserver
import webbrowser
import os

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

print(f"正在启动服务器，端口: {PORT}...")
print(f"请在浏览器中访问: http://localhost:{PORT}")

# 尝试自动打开浏览器
try:
    webbrowser.open(f"http://localhost:{PORT}")
except:
    pass

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print("服务器已启动。按 Ctrl+C 停止。")
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n服务器已停止。")
