# ใช้ Node.js image สำหรับการ build
FROM node:18 AS build
# FROM node:16 AS build

# ตั้งค่า working directory สำหรับการ build
WORKDIR /app

# คัดลอกไฟล์ package.json และ package-lock.json
COPY package*.json ./

# ติดตั้ง dependencies
RUN npm install

# คัดลอกไฟล์ทั้งหมดไปยัง container
COPY . .

# สร้างไฟล์ build ของ React (Vite จะสร้างไว้ในโฟลเดอร์ dist)
RUN npm run build

# ใช้ nginx image สำหรับเสิร์ฟไฟล์ static
FROM nginx:alpine

# คัดลอกไฟล์ build จากขั้นตอนแรกไปยังโฟลเดอร์ที่ Nginx ใช้เสิร์ฟ
# COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/dist /usr/share/nginx/html

# เปิดพอร์ต 80 สำหรับการเข้าถึง
EXPOSE 80

# เริ่ม Nginx
CMD ["nginx", "-g", "daemon off;"]
