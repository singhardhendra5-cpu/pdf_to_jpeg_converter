document.getElementById('convert-btn').addEventListener('click', function() {
    const fileInput = document.getElementById('pdf-file');
    if (!fileInput.files.length) {
        alert('Please select a PDF file first.');
        return;
    }

    const file = fileInput.files[0];
    const fileName = file.name.replace(/\.pdf$/i, ''); // Get filename without extension
    const fileReader = new FileReader();

    document.getElementById('loader').style.display = 'block';
    document.getElementById('image-container').innerHTML = '';

    fileReader.onload = function() {
        const typedarray = new Uint8Array(this.result);
        
        // Specify the worker source
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.10.377/pdf.worker.min.js';

        pdfjsLib.getDocument(typedarray).promise.then(async function(pdf) {
            const numPages = pdf.numPages;
            const container = document.getElementById('image-container');

            for (let i = 1; i <= numPages; i++) {
                const page = await pdf.getPage(i);
                const viewport = page.getViewport({ scale: 1.5 });
                const canvas = document.createElement('canvas');
                const context = canvas.getContext('2d');
                canvas.height = viewport.height;
                canvas.width = viewport.width;

                await page.render({ canvasContext: context, viewport: viewport }).promise;

                const imgData = canvas.toDataURL('image/jpeg');
                
                const col = document.createElement('div');
                col.className = 'col-md-4 text-center';
                
                const img = document.createElement('img');
                img.src = imgData;
                img.className = 'img-fluid';

                const a = document.createElement('a');
                a.href = imgData;
                a.download = `${fileName}_page_${i}.jpg`; // Use the new filename format
                a.className = 'btn btn-secondary btn-sm mt-2';
                a.textContent = `Download Page ${i}`;

                col.appendChild(img);
                col.appendChild(a);
                container.appendChild(col);
            }

            document.getElementById('loader').style.display = 'none';
        }, function (reason) {
            console.error(reason);
            alert('Error processing PDF file.');
            document.getElementById('loader').style.display = 'none';
        });
    };

    fileReader.readAsArrayBuffer(file);
});