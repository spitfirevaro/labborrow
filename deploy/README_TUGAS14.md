# Panduan Singkat Deploy Tugas 14 di AWS EC2 (Ubuntu)

## 1. EC2 Apache2 (Soal 1 & 2)
Security Group: `SSH (22)` & `HTTP (80 -> 0.0.0.0/0)`
```bash
sudo apt update && sudo apt install -y apache2 git
git clone https://github.com/spitfirevaro/labborrow.git ~/labborrow
sudo cp ~/labborrow/deploy/apache-index.html /var/www/html/index.html
sudo systemctl restart apache2
sudo systemctl status apache2
```

## 2. EC2 Back-end Flask + systemd (Soal 4 & 6)
Security Group: `SSH (22)` & `Custom TCP (5000 -> 0.0.0.0/0)`
```bash
sudo apt update && sudo apt install -y python3-flask python3-dotenv git
git clone https://github.com/spitfirevaro/labborrow.git ~/labborrow
sudo cp ~/labborrow/deploy/labborrow-backend.service /etc/systemd/system/labborrow-backend.service
sudo systemctl daemon-reload
sudo systemctl enable --now labborrow-backend
sudo systemctl status labborrow-backend
```
Uji API di browser: `http://<BACKEND-PUBLIC-DNS>:5000/api/dashboard`

## 3. EC2 Front-end Nginx (Soal 3 & 5)
Security Group: `SSH (22)` & `HTTP (80 -> 0.0.0.0/0)`
```bash
sudo apt update && sudo apt install -y nginx git
git clone https://github.com/spitfirevaro/labborrow.git ~/labborrow
sudo rm -rf /var/www/labborrow
sudo cp -r ~/labborrow/frontend /var/www/labborrow
# Arahkan frontend ke Public DNS EC2 Back-end:
echo 'window.LABBORROW_CONFIG = { APP_ENV: "production", API_BASE_URL: "http://<BACKEND-PUBLIC-DNS>:5000" };' | sudo tee /var/www/labborrow/env-config.js
sudo cp ~/labborrow/deploy/nginx-default.conf /etc/nginx/sites-available/default
sudo nginx -t && sudo systemctl restart nginx
sudo systemctl status nginx
cat /etc/nginx/sites-available/default
```
Uji di browser: `http://<FRONTEND-PUBLIC-DNS>`
