// server.js

const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const minimaxRouter = require('./routers/minimax_Router'); // 確保路徑正確
const dotenv = require('dotenv');
const helmet = require('helmet');
const OSS = require('ali-oss');
const { STS } = require('ali-oss');


dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(cors());
app.use(helmet()); // 启用所有默认的 helmet 功能
app.use(express.json()); // 解析 JSON 请求体（如果需要）
app.use(express.static(path.join(__dirname, 'node_modules/@fortawesome/fontawesome-free')));// 设置静态文件中间件，以便能够提供 Font Awesome 的 CSS
app.use(express.static(path.join(__dirname, 'public'))); // 設定靜態文件目錄

// 添加或更新 CSP Header
app.use((req, res, next) => {
    res.setHeader("Content-Security-Policy", "script-src 'self' https://gosspublic.alicdn.com");
    next();
});


// Page Router
app.use('/', minimaxRouter);


// Minimax （not yet use)
const minimaxConfig = {
    MINIMAX_API_KEY: process.env.MINIMAX_API_KEY
};


// OSS 配置
const ossConfig = {
    accessKeyId: process.env.OSS_ACCESS_KEY_ID,
    accessKeySecret: process.env.OSS_ACCESS_KEY_SECRET,
    bucket: process.env.OSS_BUCKET,
    region: process.env.OSS_REGION
};


// 支持 GET 和 POST 两种方法的 OSS token 接口
app.get('/api/oss-token', (req, res) => {
    console.log('收到 GET 请求 /api/oss-token');
    sendOSSToken(res);
});

app.post('/api/oss-token', (req, res) => {
    console.log('收到 POST 请求 /api/oss-token');
    sendOSSToken(res);
});

function sendOSSToken(res) {
    try {
        // 检查配置是否已填写
        if (ossConfig.accessKeyId.includes('替换为')) {
            return res.status(500).json({
                error: '请先配置 OSS 参数',
                message: '请在 server.js 中填写您的 OSS 配置信息'
            });
        }

        const responseData = {
            accessKeyId: ossConfig.accessKeyId,
            accessKeySecret: ossConfig.accessKeySecret,
            region: ossConfig.region,
            bucket: ossConfig.bucket,
            endpoint: `https://${ossConfig.bucket}.${ossConfig.region}.aliyuncs.com`,
            expiration: new Date(Date.now() + 3600 * 1000).toISOString(),
            timestamp: new Date().toISOString()
        };

        console.log('返回 OSS 配置:', {
            region: responseData.region,
            bucket: responseData.bucket,
            accessKeyId: responseData.accessKeyId.substring(0, 10) + '...'
        });

        res.json(responseData);

    } catch (error) {
        console.error('处理 OSS token 请求失败:', error);
        res.status(500).json({ 
            error: '服务器内部错误',
            details: error.message 
        });
    }
}

// 文件上传测试接口
app.post('/api/upload-test', async (req, res) => {
    try {
        const client = new OSS(ossConfig);
        
        // 创建一个测试文件
        const testContent = `测试文件内容 - ${new Date().toISOString()}`;
        const result = await client.put('test/connection-test.txt', 
            Buffer.from(testContent));
        
        res.json({
            success: true,
            message: 'OSS 连接测试成功',
            url: result.url,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: 'OSS 连接测试失败',
            details: error.message
        });
    }
});

// 健康检查接口
app.get('/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        service: 'OSS Upload Server',
        timestamp: new Date().toISOString(),
        endpoints: {
            'GET /api/oss-token': '获取 OSS 凭证',
            'POST /api/oss-token': '获取 OSS 凭证',
            'POST /api/upload-test': '测试 OSS 连接',
            'GET /health': '健康检查'
        }
    });
});

app.listen(PORT, () => {
    console.log('🚀 OSS 上传服务器启动成功!');
    console.log('📍 服务地址: http://localhost:' + PORT);
    console.log('⚠️  请检查 OSS 配置是否正确:');
    console.log('   Region:', ossConfig.region);
    console.log('   Bucket:', ossConfig.bucket);
    console.log('   AccessKeyId:', ossConfig.accessKeyId.substring(0, 10) + '...');
    console.log('   AccessKeySecret:', ossConfig.accessKeySecret.substring(0, 10) + '...');
    console.log(`Server running on port ${PORT}`);
    console.log('API Key loaded:', process.env.MINIMAX_API_KEY ? 'Yes' : 'No');
});
