# 托业学习系统 (Toeic-Learn)

一个功能完整的托业英语学习平台，支持词汇学习、听力训练和阅读理解三大模块，提供用户管理和学习进度追踪功能。

## 功能特性

### 核心功能
- **词汇学习**: 丰富的托业词汇库，支持分类浏览和搜索
- **记忆练习**: 单词卡模式和选择题模式，智能记录学习进度
- **听力训练**: 音频播放、听力材料和原文对照
- **阅读理解**: 文章阅读、阅读理解题目练习
- **错题本**: 自动记录练习中的错题，方便复习
- **学习进度**: 可视化学习统计数据

### 用户管理
- 用户注册/登录/登出
- 个人资料管理
- 角色权限 (普通用户/管理员)

### 管理后台
- 词汇管理 (添加/删除)
- 分类管理
- 内容管理

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端 | React 18 + Vite | 组件化开发，热更新 |
| 后端 | Express.js | Node.js RESTful API |
| 数据库 | SQLite + Prisma | 轻量级、零配置 |
| 认证 | JWT | 无状态认证 |
| 进程管理 | PM2 | 生产环境进程管理 |
| Web 服务器 | Nginx | 反向代理和静态资源服务 |

## 项目结构

```
Toeic-Learn/
├── client/                      # React 前端
│   ├── src/
│   │   ├── api/                # API 请求封装
│   │   ├── components/          # 公共组件
│   │   ├── contexts/           # React Context
│   │   ├── pages/              # 页面组件
│   │   ├── App.jsx             # 路由配置
│   │   ├── main.jsx            # 入口文件
│   │   └── index.css           # 全局样式
│   └── package.json
├── server/                      # Express 后端
│   ├── src/
│   │   ├── controllers/         # 控制器
│   │   ├── middlewares/         # 中间件
│   │   ├── routes/             # 路由
│   │   ├── prisma/             # Prisma 客户端
│   │   └── index.js            # 入口文件
│   ├── prisma/
│   │   ├── schema.prisma       # 数据库 Schema
│   │   └── toeic.db            # SQLite 数据库
│   ├── package.json
│   └── .env                    # 环境变量
├── docs/                        # 文档
├── docker-compose.yml           # Docker 部署配置
├── Dockerfile.client            # 前端 Docker 镜像
├── Dockerfile.server            # 后端 Docker 镜像
└── nginx.conf                  # Nginx 配置
```

## 本地开发

### 环境要求

- Node.js 18+
- npm 或 yarn

### 启动后端

```bash
cd server

# 安装依赖
npm install

# 生成 Prisma 客户端
npx prisma generate

# 创建数据库表
npx prisma db push

# 启动开发服务器
npm run dev
```

后端服务运行在 http://localhost:3001

### 启动前端

```bash
cd client

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

前端服务运行在 http://localhost:5173

### 访问应用

打开浏览器访问 http://localhost:5173

### 默认管理员账号

注册时将 role 设置为 `admin` 即可创建管理员账号。

## 生产环境部署

### 方式一：Docker 部署

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f
```

### 方式二：手动部署到 VM

#### 1. 安装依赖

```bash
# 安装 Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 安装 PM2
sudo npm install -g pm2

# 安装 Nginx
sudo apt-get install -y nginx
```

#### 2. 部署后端

```bash
cd server
npm install --production
npx prisma generate
npx prisma db push

# 使用 PM2 启动
pm2 start src/index.js --name toeic-api
pm2 save
pm2 startup
```

#### 3. 部署前端

```bash
cd client
npm install
npm run build
```

#### 4. 配置 Nginx

```bash
sudo vim /etc/nginx/conf.d/toeic.conf
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/client/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo nginx -t
sudo systemctl restart nginx
```

#### 5. 配置 HTTPS (可选)

```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

## API 文档

### 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/me | 获取当前用户 |

### 词汇接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/vocabularies | 获取词汇列表 |
| GET | /api/vocabularies/:id | 获取词汇详情 |
| POST | /api/vocabularies | 创建词汇 (管理员) |
| PUT | /api/vocabularies/:id | 更新词汇 (管理员) |
| DELETE | /api/vocabularies/:id | 删除词汇 (管理员) |
| GET | /api/vocabularies/categories | 获取分类列表 |
| POST | /api/vocabularies/categories | 创建分类 (管理员) |

### 听力接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/listening | 获取听力列表 |
| GET | /api/listening/:id | 获取听力详情 |
| POST | /api/listening | 创建听力 (管理员) |
| PUT | /api/listening/:id | 更新听力 (管理员) |
| DELETE | /api/listening/:id | 删除听力 (管理员) |

### 阅读接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/reading | 获取文章列表 |
| GET | /api/reading/:id | 获取文章详情 |
| POST | /api/reading | 创建文章 (管理员) |
| PUT | /api/reading/:id | 更新文章 (管理员) |
| DELETE | /api/reading/:id | 删除文章 (管理员) |

### 进度接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/progress | 获取学习进度 |
| POST | /api/progress/review | 记录复习结果 |
| GET | /api/progress/wrong-questions | 获取错题本 |
| POST | /api/progress/wrong-questions | 添加错题 |

## 数据库 Schema

系统使用 SQLite 数据库，主要表结构：

- **User**: 用户表
- **VocabularyCategory**: 词汇分类表
- **Vocabulary**: 词汇表
- **ListeningQuestion**: 听力题目表
- **ReadingPassage**: 阅读文章表
- **UserProgress**: 用户学习进度表
- **UserWrongQuestion**: 用户错题表

## 环境变量

### server/.env

```env
DATABASE_URL="file:./toeic.db"
JWT_SECRET="your-secret-key-change-in-production"
PORT=3001
```

## 许可证

MIT License
