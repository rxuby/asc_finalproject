# ใช้ Node.js image จาก Docker Hub
FROM node:14

# กำหนด working directory ใน container
WORKDIR /app

# คัดลอกไฟล์ package.json และ package-lock.json ไปยัง container
COPY package*.json ./

# ติดตั้ง dependencies
RUN npm install

# คัดลอกไฟล์ทั้งหมดจากเครื่องไปยัง container
COPY . .

# เปิดพอร์ตที่แอปพลิเคชันจะใช้
EXPOSE 3000

# รันคำสั่งในการเริ่มต้นแอปพลิเคชัน
CMD ["npm", "start"]

