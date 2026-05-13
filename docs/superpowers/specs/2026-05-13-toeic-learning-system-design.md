# 托业学习系统设计方案

## 1. 项目概述

**项目名称：** Toeic-Learn 托业学习系统
**项目类型：** Web 全栈应用
**核心功能：** 托业考试学习平台，包含词汇记忆、听力练习、阅读理解三大模块，支持用户管理和学习进度追踪
**目标用户：** 托业备考学生、企业英语培训学员

## 2. 技术架构

### 2.1 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 前端框架 | React 18 + Vite | 组件化开发，热更新支持 |
| 后端框架 | Express.js | Node.js RESTful API |
| 数据库 | SQLite + Prisma ORM | 轻量级、零配置 |
| 认证方式 | JWT (JSON Web Token) | 无状态认证 |
| 部署方式 | Docker + Nginx | 一键部署生产环境 |

### 2.2 系统架构图

```
┌─────────────────────────────────────────────────────────┐
│                      用户浏览器                          │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP/HTTPS
┌─────────────────────────▼───────────────────────────────┐
│                    Nginx 反向代理                        │
│              (负载均衡 + 静态资源缓存)                    │
└─────────────────────────┬───────────────────────────────┘
                          │
        ┌─────────────────┴─────────────────┐
        │                                   │
┌───────▼────────┐               ┌──────────▼──────────┐
│   React SPA    │               │   Express API Server │
│   (Vite 构建)   │               │    (端口 3001)       │
└────────────────┘               └──────────┬──────────┘
                                           │
                                  ┌────────▼────────┐
                                  │     SQLite       │
                                  │   (toeic.db)     │
                                  └─────────────────┘
```

## 3. 功能模块

### 3.1 用户模块

| 功能 | 说明 |
|------|------|
| 用户注册 | 邮箱/用户名/密码注册 |
| 用户登录 | JWT Token 认证 |
| 个人信息 | 修改资料、密码 |
| 角色权限 | 普通用户、管理员 |

### 3.2 词汇模块 (优先级：高)

| 功能 | 说明 |
|------|------|
| 词库管理 | 词汇的增删改查 |
| 词汇分类 | 按场景分类（商务、旅行、IT等） |
| 记忆练习 | 单词卡、听写测试、选择题 |
| 错题本 | 记录练习中的错题 |
| 学习进度 | 追踪用户词汇掌握情况 |

### 3.3 听力模块 (优先级：中)

| 功能 | 说明 |
|------|------|
| 听力材料管理 | 音频文件上传和管理 |
| 听力练习 | 音频播放、理解答题 |
| 听力历史 | 记录练习记录 |

### 3.4 阅读模块 (优先级：低)

| 功能 | 说明 |
|------|------|
| 文章管理 | 阅读文章上传和管理 |
| 阅读理解 | 文章阅读、题目作答 |
| 阅读历史 | 记录阅读记录 |

### 3.5 管理后台

| 功能 | 说明 |
|------|------|
| 用户管理 | 查看、管理用户 |
| 内容管理 | 词汇/听力/阅读内容管理 |
| 数据统计 | 学习数据概览 |

## 4. 数据库设计

### 4.1 ER 图

```
users ─────< user_progress
    │              │
    │              ▼
    │       vocabulary_categories
    │              │
    └──────< vocabularies >─────< user_wrong_questions
              │
              │
       listening_questions
              │
       reading_passages
```

### 4.2 数据表结构

#### users (用户表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| username | String | 用户名，唯一 |
| email | String | 邮箱，唯一 |
| password | String | 加密密码 |
| role | Enum | user/admin |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

#### vocabularies (词汇表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| word | String | 英文单词 |
| phonetic | String | 音标 |
| meaning | String | 中文含义 |
| example | String | 例句 |
| categoryId | Int (FK) | 分类ID |
| createdAt | DateTime | 创建时间 |

#### vocabulary_categories (词汇分类表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| name | String | 分类名称 |
| description | String | 分类描述 |

#### listening_questions (听力题目表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| title | String | 题目标题 |
| audioUrl | String | 音频地址 |
| transcript | String | 听力原文 |
| options | JSON | 选项 |
| correctAnswer | String | 正确答案 |
| createdAt | DateTime | 创建时间 |

#### reading_passages (阅读文章表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| title | String | 文章标题 |
| content | Text | 文章内容 |
| questions | JSON | 阅读理解题目 |
| createdAt | DateTime | 创建时间 |

#### user_progress (用户学习进度表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| userId | Int (FK) | 用户ID |
| vocabularyId | Int (FK) | 词汇ID |
| masteryLevel | Int | 掌握程度 (0-5) |
| lastReviewedAt | DateTime | 最后复习时间 |

#### user_wrong_questions (用户错题表)

| 字段 | 类型 | 说明 |
|------|------|------|
| id | Int (PK) | 主键自增 |
| userId | Int (FK) | 用户ID |
| questionType | Enum | vocabulary/listening/reading |
| questionId | Int | 题目ID |
| wrongAnswer | String | 错误答案 |
| createdAt | DateTime | 错题时间 |

## 5. API 设计

### 5.1 认证接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| POST | /api/auth/logout | 用户登出 |
| GET | /api/auth/me | 获取当前用户 |

### 5.2 词汇接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/vocabularies | 获取词汇列表 |
| GET | /api/vocabularies/:id | 获取词汇详情 |
| POST | /api/vocabularies | 创建词汇 (管理员) |
| PUT | /api/vocabularies/:id | 更新词汇 (管理员) |
| DELETE | /api/vocabularies/:id | 删除词汇 (管理员) |
| GET | /api/categories | 获取分类列表 |
| POST | /api/vocabularies/practice | 词汇练习 |

### 5.3 听力接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/listening | 获取听力列表 |
| GET | /api/listening/:id | 获取听力详情 |
| POST | /api/listening | 创建听力 (管理员) |
| PUT | /api/listening/:id | 更新听力 (管理员) |
| DELETE | /api/listening/:id | 删除听力 (管理员) |

### 5.4 阅读接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/reading | 获取文章列表 |
| GET | /api/reading/:id | 获取文章详情 |
| POST | /api/reading | 创建文章 (管理员) |
| PUT | /api/reading/:id | 更新文章 (管理员) |
| DELETE | /api/reading/:id | 删除文章 (管理员) |

### 5.5 用户进度接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/progress | 获取学习进度 |
| GET | /api/wrong-questions | 获取错题本 |
| POST | /api/progress/review | 记录复习结果 |

## 6. 前端页面结构

```
/src
├── pages/
│   ├── Home.jsx              # 首页
│   ├── Login.jsx             # 登录页
│   ├── Register.jsx          # 注册页
│   ├── Vocabulary/
│   │   ├── List.jsx          # 词汇列表
│   │   ├── Practice.jsx       # 词汇练习
│   │   └── Card.jsx          # 单词卡
│   ├── Listening/
│   │   ├── List.jsx          # 听力列表
│   │   └── Practice.jsx      # 听力练习
│   ├── Reading/
│   │   ├── List.jsx          # 阅读列表
│   │   └── Article.jsx       # 文章阅读
│   ├── Profile.jsx           # 个人中心
│   ├── WrongQuestions.jsx    # 错题本
│   └── Admin/
│       ├── Dashboard.jsx     # 管理后台
│       └── ContentManage.jsx # 内容管理
├── components/
│   ├── Layout.jsx             # 布局组件
│   ├── VocabularyCard.jsx    # 词汇卡片
│   ├── AudioPlayer.jsx       # 音频播放器
│   └── QuestionCard.jsx      # 题目卡片
└── contexts/
    └── AuthContext.jsx       # 认证上下文
```

## 7. 部署方案

### 7.1 Docker 部署

```yaml
# docker-compose.yml
services:
  api:
    build: ./server
    ports:
      - "3001:3001"
    volumes:
      - ./server:/app
      - db-data:/app/prisma

  web:
    build: ./client
    ports:
      - "80:80"
    depends_on:
      - api

volumes:
  db-data:
```

### 7.2 Nginx 配置

```nginx
server {
    listen 80;
    server_name _;

    # React 静态资源
    location / {
        root /usr/share/nginx/html;
        try_files $uri $uri/ /index.html;
    }

    # API 代理
    location /api {
        proxy_pass http://api:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
    }
}
```

## 8. 项目目录结构

```
Toeic-Learn/
├── client/                 # React 前端
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
├── server/                 # Express 后端
│   ├── src/
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/
│   │   └── index.js
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── docs/                   # 文档
│   └── specs/
├── docker-compose.yml
├── Dockerfile.client
├── Dockerfile.server
└── nginx.conf
```

## 9. 优先级与开发计划

### Phase 1: 基础框架 (MVP)
1. 项目脚手架搭建 (Express + React)
2. 数据库设计与 Prisma 配置
3. 用户认证 (注册/登录/JWT)
4. 词汇模块基础 (CRUD)

### Phase 2: 核心功能
5. 词汇练习功能 (单词卡、选择题)
6. 错题本功能
7. 学习进度追踪

### Phase 3: 扩展功能
8. 听力模块
9. 阅读模块
10. 管理后台

## 10. 验收标准

- [ ] 用户可以注册、登录、登出
- [ ] 用户可以查看和搜索词汇
- [ ] 用户可以进行词汇练习（单词卡、选择题）
- [ ] 用户可以看到自己的学习进度和错题
- [ ] 管理员可以管理词汇内容
- [ ] 系统可通过 Docker 一键部署
