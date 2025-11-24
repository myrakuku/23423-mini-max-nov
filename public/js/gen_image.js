let generatedImageUrl = '';
        document.addEventListener("DOMContentLoaded", function() {
            const apiKey = 'eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJHcm91cE5hbWUiOiJKb2hubnkgTGVlIiwiVXNlck5hbWUiOiJKb2hubnkgTGVlIiwiQWNjb3VudCI6IiIsIlN1YmplY3RJRCI6IjE5Nzc2MTkzNzg1MDEzMjkyMzYiLCJQaG9uZSI6IiIsIkdyb3VwSUQiOiIxOTc3NjE5Mzc4NDk3MTMwODM2IiwiUGFnZU5hbWUiOiIiLCJNYWlsIjoiam9obm55bGVlY2hldWt5YW5AZ21haWwuY29tIiwiQ3JlYXRlVGltZSI6IjIwMjUtMTAtMzEgMDk6NTI6MDIiLCJUb2tlblR5cGUiOjEsImlzcyI6Im1pbmltYXgifQ.Fqhu2-miIUrzYMHiaTKb6FQY9YLrOT2SO5Z1ys6Y2C33yx6u5gxMYeczMjPz4vzl10P0rPDRYJcw3bqT33OSuke0JrIIrKm5bshigHmMK44lrxH9HbEBM11TYnaIJXN7TjQuh-EPZT6TKki36yqTyBMQhYFJ16-KlcLFuXv3eB8u88qUZdsD3QYR8VFEynHIuKkxEywmnaSjjJejz60lMy6ETsR26BJ9duGolY7Soxg3AEJO8kqMnpPhEmSMXiCLormZYEek3-t-8FiexOLqXbpz2FdJFig4IlNgkUFK3BpQ6JQA6vN69AP7eY5QDMsrQiLwMLg1CmeNeQBbfrakSg';
            
            // Generate Image按钮点击事件
            document.getElementById('generate-image-btn').addEventListener('click', async () => {
                
                const model = document.getElementById('image_model').value;
                const prompt = document.getElementById('image_prompt').value;
                const ratio = document.getElementById('image_ratio').value;
                
                // 验证输入
                if (!prompt.trim()) {
                    showStatus('fail', 'Please enter a prompt description.');
                    return;
                }
                // 禁用按钮防止重复点击
                const generateBtn = document.getElementById('generate-image-btn');
                generateBtn.disabled = true;
                generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Generating...';

                
                try {
                    // 显示处理状态
                    showStatus('process', 'Generating image... The generation process will take an minutes. Please do not leave this page.');
                    
                    // 调用图片生成API
                    const result = await generateImage({
                        model: model,
                        prompt: prompt,
                        aspect_ratio: ratio,
                        response_format: "url",
                        n: 1
                    });
                    
                    // 成功生成图片
                    if (result.base_resp.status_code === 0 && result.data.image_urls && result.data.image_urls.length > 0) {
                        // 设置请求ID
                        document.getElementById('image-task-id').textContent = result.id;
                        // 显示成功状态
                        showStatus('success', 'Image generated successfully!');
                        // 显示生成的图片
                        displayGeneratedImage(result.data.image_urls[0]);
                        generateBtn.disabled = false; // 启用按钮并恢复状态
                        generateBtn.innerHTML = 'Generated';
                    } else {
                        throw new Error(result.base_resp.status_msg || 'Image generation failed');
                        generateBtn.disabled = false; // 启用按钮并恢复状态
                        generateBtn.innerHTML = 'Fail';
                        downloadElement.style.display = 'none';
                    }
                    
                } catch (error) {
                    console.error('Image generation failed:', error);
                    showStatus('fail', 'Error: ' + error.message);
                    generateBtn.disabled = false; // 启用按钮并恢复状态
                    generateBtn.innerHTML = 'Fail';
                    downloadElement.style.display = 'none';
                }
            });
            
            // 显示状态信息
            function showStatus(type, message) {
                const element = document.getElementById(`image_status_${type}`);
                element.textContent = message;
                element.classList.remove('hidden');
            }
            
            
            // 显示生成的图片
            function displayGeneratedImage(imageUrl) {
                const imageElement = document.getElementById('image-gen');
                const downloadBtn = document.getElementById('download-image-btn');
                const resultContainer = document.getElementById('image-result-container');
                
                // 设置图片URL
                imageElement.src = imageUrl;
                imageElement.style.display = 'block';

                
                // 设置下载链接
                downloadBtn.href = imageUrl;
                downloadBtn.download = 'generated-image.jpg';
                downloadBtn.classList.remove('hidden');               
                
                // 显示结果容器
                resultContainer.classList.remove('hidden');
                generatedImageUrl = imageUrl
            }
            
            // 调用图片生成API
            async function generateImage(params) {
                try {
                    const response = await fetch('https://api.minimax.io/v1/image_generation', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${apiKey}`
                        },
                        body: JSON.stringify(params)
                    });

                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    
                    const data = await response.json();
                    return data;
                    
                } catch (error) {
                    console.error('API call failed:', error);
                    throw new Error('API call failed: ' + error.message);
                }
            }
        });