// 缓存版本号
const CACHE_NAME = '2048-game-v1';

// 需要缓存的文件列表
const CACHE_FILES = [
    '/',
    '/index.html',
    '/style.css',
    '/script.js',
    '/favicon.ico'
];

// 安装Service Worker
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Service Worker: 缓存文件中...');
                return cache.addAll(CACHE_FILES);
            })
            .then(() => {
                console.log('Service Worker: 安装完成');
                return self.skipWaiting(); // 跳过等待，立即激活
            })
    );
});

// 激活Service Worker
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        // 删除旧版本的缓存
                        if (cacheName !== CACHE_NAME) {
                            console.log('Service Worker: 删除旧缓存', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('Service Worker: 激活完成');
                // 控制所有打开的客户端
                return self.clients.claim();
            })
    );
});

// 拦截请求并返回缓存的资源
self.addEventListener('fetch', (event) => {
    event.respondWith(
        caches.match(event.request)
            .then((response) => {
                // 如果缓存中有匹配的资源，返回缓存的资源
                if (response) {
                    return response;
                }
                
                // 否则，发起网络请求
                return fetch(event.request).catch(() => {
                    // 网络请求失败时，可以返回一个备用页面
                    if (event.request.mode === 'navigate') {
                        return caches.match('/index.html');
                    }
                });
            })
    );
});