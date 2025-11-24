
    document.addEventListener("DOMContentLoaded", function() {
    const apiKey = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJHcm91cE5hbWUiOiJKb2hubnkgTGVlIiwiVXNlck5hbWUiOiJKb2hubnkgTGVlIiwiQWNjb3VudCI6IiIsIlN1YmplY3RJRCI6IjE5Nzc2MTkzNzg1MDEzMjkyMzYiLCJQaG9uZSI6IiIsIkdyb3VwSUQiOiIxOTc3NjE5Mzc4NDk3MTMwODM2IiwiUGFnZU5hbWUiOiIiLCJNYWlsIjoiam9obm55bGVlY2hldWt5YW5AZ21haWwuY29tIiwiQ3JlYXRlVGltZSI6IjIwMjUtMTAtMzEgMDk6NTI6MDIiLCJUb2tlblR5cGUiOjEsImlzcyI6Im1pbmltYXgifQ.Fqhu2-miIUrzYMHiaTKb6FQY9YLrOT2SO5Z1ys6Y2C33yx6u5gxMYeczMjPz4vzl10P0rPDRYJcw3bqT33OSuke0JrIIrKm5bshigHmMK44lrxH9HbEBM11TYnaIJXN7TjQuh-EPZT6TKki36yqTyBMQhYFJ16-KlcLFuXv3eB8u88qUZdsD3QYR8VFEynHIuKkxEywmnaSjjJejz60lMy6ETsR26BJ9duGolY7Soxg3AEJO8kqMnpPhEmSMXiCLormZYEek3-t-8FiexOLqXbpz2FdJFig4IlNgkUFK3BpQ6JQA6vN69AP7eY5QDMsrQiLwMLg1CmeNeQBbfrakSg';  // 替換為您的 API 密鑰

    document.getElementById('generate-btn').addEventListener('click', async () => {

        const prompt = document.getElementById('prompt').value;
        const duration = 6;
        const model = document.getElementById('model').value;
        // const resolution = document.getElementById('resolution').value;
        const image_url = generatedImageUrl;
        const statusElement_notice = document.getElementById('status_notice');
        const statusElement_process = document.getElementById('status_process');
        const statusElement_success = document.getElementById('status_success');
        const statusElement_fail = document.getElementById('status_fail');
        const taskIdElement = document.getElementById('task-id');
        const loaderElement = document.getElementById('loader');

        const generateBtn = document.getElementById('generate-btn');
            generateBtn.disabled = true;
            generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Generating...';
                

        // 生成影片請求
        try {
            const createResponse = await fetch('https://api.minimax.io/v1/video_generation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: model,
                    prompt: prompt,
                    subject_reference: [
                        {
                            type: "character",
                            image: [image_url]
                        }
                    ]
                })
            });

            const createData = await createResponse.json();
            
            if (createData.base_resp.status_code === 0) {
                const taskId = createData.task_id;
                statusElement_notice.textContent = 'The generation process will take around 5 minutes. Please do not leave this page.';
                taskIdElement.textContent = taskId;
                checkStatus(taskId);
            } else {
                statusElement_fail.textContent = 'Error: ' + createData.base_resp.status_msg;
                generateBtn.disabled = false; // 启用按钮并恢复状态
                generateBtn.innerHTML = 'Fail';
                downloadElement.style.display = 'none';
            }
        } catch (error) {
            console.error('An error occurred while generating the video:', error);
            statusElement_fail.textContent = 'Error: ' + error.message;
            generateBtn.disabled = false; // 启用按钮并恢复状态
            generateBtn.innerHTML = 'Fail';
            downloadElement.style.display = 'none';
        }
    });


    async function checkStatus(taskId) {
        const statusElement_process = document.getElementById('status_process');
        const statusElement_success = document.getElementById('status_success');
        const statusElement_fail = document.getElementById('status_fail');

        const interval = setInterval(async () => {
            try {
                const statusResponse = await fetch(`https://api.minimax.io/v1/query/video_generation?task_id=${taskId}`, {
                    headers: {
                        'Authorization': `Bearer ${apiKey}`
                    }
                });

                const statusData = await statusResponse.json();
                if (statusData.base_resp.status_code === 0) {
                    if (statusData.status === 'Success') {
                        clearInterval(interval);
                        const fileId = statusData.file_id;
                        statusElement_success.textContent = 'The video has been generated.';

                        // 取得影片下載鏈接
                        await getDownloadLink(fileId);
                    } else {
                        statusElement_process.textContent = 'Video Status: ' + statusData.status;
                    }
                } else {
                    clearInterval(interval);
                    statusElement_fail.textContent = 'Error: ' + statusData.base_resp.status_msg;
                }
            } catch (error) {
                clearInterval(interval);
                console.error('An error occurred while querying the status:', error);
                statusElement_fail.textContent = 'Error: ' + error.message;
            }
        }, 5000); // 每5秒查詢一次狀態
    }

    async function getDownloadLink(fileId) {
        const downloadElement = document.getElementById('download-btn');
        const downloadUrlElement = document.getElementById('download-url');
        const loaderElement = document.getElementById('loader');
        
        try {
            const downloadResponse = await fetch(`https://api.minimax.io/v1/files/retrieve?file_id=${fileId}`, {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                }
            });

            const downloadData = await downloadResponse.json();
            const generateBtn = document.getElementById('generate-btn');
                    generateBtn.disabled = false; // 启用按钮并恢复状态
                    generateBtn.innerHTML = 'Generated.';
            
            if (downloadData.base_resp.status_code === 0) {
                const downloadUrl = downloadData.file.download_url;
                downloadElement.href = downloadUrl;
                downloadElement.textContent = 'Dowload Video';
                downloadElement.style.display = 'inline'; // 顯示下載按鈕
                downloadUrlElement.textContent = downloadUrl; // 顯示影片鏈接   
            } else {
                console.error('Failed to retrieve download link:', downloadData.base_resp.status_msg);
            }
        } catch (error) {
            console.error('Download link request failed.:', error);
        }
    } 
});

