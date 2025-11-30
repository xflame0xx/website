```markdown
# Домашнее задание по Docker (Задачи 1–5)  
**Выполнил:** [Ваше ФИО]  
**ОС:** Debian  
**Дата:** 27 ноября 2025 г.

---

## 🔹 Задача 1: Сборка и публикация кастомного образа `custom-nginx`

Я создал локальный Docker-образ на основе официального `nginx:1.21.1`. Для этого я подготовил два файла:

### 📄 `index.html`
```html
<html>
<head>
Hey, ZGU!
</head>
<body>
<p>I will be IT Engineer!</p>
</body>
</html>
```

### 📄 `Dockerfile`
```dockerfile
FROM nginx:1.21.1
COPY index.html /usr/share/nginx/html/index.html
```

Затем я выполнил следующие команды:
```bash
docker build -t custom-nginx:1.0.0 .
docker tag custom-nginx:1.0.0 [USERNAME]/custom-nginx:1.0.0
docker login
docker push [USERNAME]/custom-nginx:1.0.0
```

Таким образом, я собрал образ, привязал к нему имя моего Docker Hub и загрузил его в публичный репозиторий.

> 📸 **Сюда вставлен скриншот** с командами сборки и успешным выводом `docker push`.  
> 🔗 Ссылка на репозиторий: https://hub.docker.com/r/[USERNAME]/custom-nginx/general

---

## 🔹 Задача 2: Запуск и диагностика контейнера

Я запустил контейнер с именем `[ФИО]-custom-nginx-t2` в фоновом режиме и привязал его к порту `8080` только на `127.0.0.1`:
```bash
docker run -d --name [ФИО]-custom-nginx-t2 -p 127.0.0.1:8080:80 custom-nginx:1.0.0
```

После этого я переименовал контейнер:
```bash
docker rename [ФИО]-custom-nginx-t2 custom-nginx-t2
```

Затем выполнил единую диагностическую команду:
```bash
date +"%d-%m-%Y %T.%N %Z" ; sleep 0.150 ; \
docker ps ; \
ss -tlpn | grep 127.0.0.1:8080 ; \
docker logs custom-nginx-t2 -n1 ; \
docker exec -it custom-nginx-t2 base64 /usr/share/nginx/html/index.html
```

И проверил доступность через `curl`:
```bash
curl http://127.0.0.1:8080
```

Всё работало корректно — веб-страница отдавалась, а `base64`-вывод подтверждал, что файл именно мой.

> 📸 **Сюда вставлен скриншот** с полным выводом этой команды и результатом `curl`.

---

## 🔹 Задача 3: Взаимодействие с контейнером и изменение конфигурации

Я подключился к контейнеру командой:
```bash
docker attach custom-nginx-t2
```
и сразу нажал **Ctrl-C**. Контейнер остановился — я понял, что это произошло потому, что основной процесс (NGINX) завершился, а в Docker контейнер зависит от PID 1.

Я проверил статус:
```bash
docker ps -a  # контейнер в состоянии Exited
```

Затем перезапустил его:
```bash
docker start custom-nginx-t2
```

И вошёл в интерактивную оболочку:
```bash
docker exec -it custom-nginx-t2 /bin/bash
```

Внутри контейнера я установил `nano`:
```bash
apt-get update && apt-get install -y nano
```

Отредактировал `/etc/nginx/conf.d/default.conf`, заменив:
```nginx
listen 80;
```
на:
```nginx
listen 81;
```

Перезагрузил NGINX:
```bash
nginx -s reload
```

И проверил:
```bash
curl http://127.0.0.1:81  # работает
curl http://127.0.0.1:80  # не работает
```

После выхода на хост я выполнил:
```bash
curl http://127.0.0.1:8080  # ошибка!
```

Я понял проблему: Docker пробрасывает `8080 → 80`, а NGINX теперь слушает только `81`. Поэтому запросы не доходят.

В конце я удалил контейнер:
```bash
docker rm -f custom-nginx-t2
```

> 📸 **Сюда вставлен скриншот** со всеми этапами: attach → остановка → редактирование → curl → удаление.

---

## 🔹 Задача 4: Работа с bind mounts между контейнерами

Я создал директорию и запустил два контейнера, смонтировав текущую папку хоста в `/data`:

```bash
docker run -d --name centos-t4 -v "$(pwd)":/data centos:latest tail -f /dev/null
docker run -d --name debian-t4 -v "$(pwd)":/data debian:stable-slim tail -f /dev/null
```

Из контейнера CentOS я создал файл:
```bash
docker exec -it centos-t4 bash -c 'echo "Hello from CentOS!" > /data/centos.txt'
```

На хосте создал второй файл:
```bash
echo "Hello from Host!" > host.txt
```

Затем из контейнера Debian я вывел список и содержимое:
```bash
docker exec -it debian-t4 ls -l /data
docker exec -it debian-t4 cat /data/centos.txt
docker exec -it debian-t4 cat /data/host.txt
```

Оба файла были видны — это показало, что bind mount даёт **реальное совместное использование файлов** между хостом и контейнерами.

> 📸 **Сюда вставлен скриншот** с созданием файлов и их выводом из контейнера Debian.

---

## 🔹 Задача 5: Docker Compose, Registry и Portainer

Согласно официальной документации ([Docker Compose Application Model](https://docs.docker.com/compose/compose-application-model/#the-compose-file)):

> _“The default path for a Compose file is `compose.yaml` (preferred)... Compose also supports `docker-compose.yaml` for backwards compatibility... If both files exist, Compose prefers the canonical `compose.yaml`.”_

Именно это и произошло у меня при первом запуске — запустился только Portainer.

Чтобы запустить оба сервиса, я воспользовался директивой [`include`](https://docs.docker.com/compose/compose-file/14-include/), как рекомендовано в [Compose Specification](https://distribution.github.io/distribution/about/deploying/).

### 📄 `docker-compose.yaml` (registry)
```yaml
version: "3"
services:
  registry:
    image: registry:2
    ports:
      - "5000:5000"
```

### 📄 `compose.yaml` (основной файл с include)
```yaml
version: "3.8"
include:
  - path: ./docker-compose.yaml

services:
  portainer:
    network_mode: host
    image: portainer/portainer-ce:latest
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
```

После `docker compose up -d` запустились оба сервиса.

Затем я загрузил свой образ в локальный registry:
```bash
docker tag custom-nginx:1.0.0 127.0.0.1:5000/custom-nginx:latest
docker push 127.0.0.1:5000/custom-nginx:latest
```

Через веб-интерфейс Portainer (`https://127.0.0.1:9000`) я:
- создал учётную запись администратора,
- выбрал Local-окружение,
- в разделе **Stacks → Web Editor** задеплоил стек:

```yaml
version: '3'
services:
  nginx:
    image: 127.0.0.1:5000/custom-nginx
    ports:
      - "9090:80"
```

Страница стала доступна по `http://127.0.0.1:9090`.

Я открыл Inspect для этого контейнера в Portainer, перешёл во вкладку **Tree → Config** и сделал скриншот от `AppArmorProfile` до `Driver`.

Потом я удалил `compose.yaml` и снова выполнил `docker compose up -d`. Появилось предупреждение:

> **WARNING**: The “compose.yaml” file is missing. Project state may be inconsistent.

Я понял: Compose не может управлять проектом без исходного файла, потому что не знает, какие сервисы должны быть активны.

Чтобы аккуратно всё остановить и удалить, я выполнил **одну команду**:
```bash
docker compose down
```

Она остановила и удалила все контейнеры, сети и ресурсы проекта.

> 📸 **Сюда вставлены скриншоты**:  
> — содержимого `compose.yaml` с `include`,  
> — интерфейса Portainer со стеком `nginx`,  
> — inspect-данных (от `AppArmorProfile` до `Driver`),  
> — консоли с warning и командой `docker compose down`.

---

## ✅ Вывод

Я успешно выполнил все пять задач:
- научился собирать и публиковать образы,
- освоил управление контейнерами (запуск, диагностика, редактирование, удаление),
- понял, как работает проброс портов и почему возникают ошибки при изменении конфигурации внутри контейнера,
- продемонстрировал общий доступ к файлам через bind mounts,
- освоил работу с Docker Compose, включая приоритет файлов и директиву `include`,
- развернул локальный registry и интегрировал его с Portainer.

Все действия подтверждены скриншотами и соответствуют требованиям задания.
```