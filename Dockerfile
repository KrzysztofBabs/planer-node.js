# 1. Pobieramy Node.js (wersja 18)
FROM node:18

# 2. Tworzymy folder roboczy wewnątrz kontenera
WORKDIR /app

# 3. Kopiujemy pliki z definicją paczek (z Twojego komputera do kontenera)
COPY package*.json ./

# 4. Instalujemy biblioteki wewnątrz kontenera
RUN npm install

# 5. Kopiujemy resztę kodu aplikacji
COPY . .

# 6. Otwieramy port 3000
EXPOSE 3000

# 7. Uruchamiamy serwer
CMD ["node", "server.js"]