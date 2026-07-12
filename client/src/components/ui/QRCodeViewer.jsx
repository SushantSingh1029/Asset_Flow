const QRCodeViewer = ({ qrCodeUrl, assetId }) => {
  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR - ${assetId}</title>
          <style>
            body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; font-family: sans-serif; }
            .container { text-align: center; border: 1px solid #ccc; padding: 20px; border-radius: 8px; }
            img { width: 200px; height: 200px; }
            h2 { margin-top: 10px; font-size: 1.2rem; }
          </style>
        </head>
        <body>
          <div class="container">
            <img src="${qrCodeUrl}" alt="QR Code" />
            <h2>${assetId}</h2>
          </div>
          <script>
            window.onload = () => { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
  };

  return (
    <div className="flex flex-col items-center bg-slate-900 p-4 rounded-xl border border-slate-800 w-48">
      {qrCodeUrl ? (
        <>
          <img src={qrCodeUrl} alt="QR Code" className="w-32 h-32 mb-4 bg-white rounded-lg p-1" />
          <p className="font-mono text-sm text-slate-400 mb-4">{assetId}</p>
          <button 
            onClick={handlePrint}
            className="w-full py-2 bg-blue-600/10 text-blue-500 hover:bg-blue-600/20 border border-blue-500/20 rounded-lg text-sm transition-colors"
          >
            Print Label
          </button>
        </>
      ) : (
        <span className="text-sm text-slate-500 py-12">No QR Code generated</span>
      )}
    </div>
  );
};

export default QRCodeViewer;
