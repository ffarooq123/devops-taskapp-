# DevOps TaskApp (GitHub + Jenkins + Docker)

4 containers:
1. frontend (Nginx)  2. backend (Node.js)  3. db (PostgreSQL)  4. jenkins

Flow: Code push -> GitHub -> Webhook -> Jenkins -> Build -> Test -> Deploy -> Health Check

## Online setup (GitHub Codespaces, apne PC par kuch install nahi)

1. GitHub par naya PUBLIC repo banayein (e.g. `devops-taskapp`), aur is folder ki saari files upload karein
   (`.devcontainer` folder bhi upload hona chahiye).
2. Repo mein: Code -> Codespaces -> Create codespace on main. Browser mein VS Code khul jayega.
3. Codespace ke terminal mein:
       cd jenkins
       docker compose up -d --build
   (3-5 minute lagte hain)
4. "Ports" tab mein 8080 (Jenkins) par right click -> Port Visibility -> Public.
5. Jenkins kholein (8080 ka link). Password nikalne ke liye:
       docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   "Install suggested plugins" karein, aur admin user banayein.
6. New Item -> naam `taskapp-pipeline` -> Pipeline -> OK
   - Build Triggers: "GitHub hook trigger for GITScm polling" tick karein
   - Pipeline -> Definition: "Pipeline script from SCM" -> SCM: Git
   - Repository URL: https://github.com/<username>/devops-taskapp.git
   - Branch: */main
   - Script Path: Jenkinsfile
   - Save -> "Build Now"
7. Build green ho jaye to Ports tab mein 8081 (TaskApp) kholein: app live hai.
8. GitHub webhook: Repo -> Settings -> Webhooks -> Add webhook
   - Payload URL: <Jenkins 8080 ka public link>/github-webhook/
   - Content type: application/json
   - Event: Just the push event
9. Demo: GitHub par frontend/index.html mein heading badal kar commit karein.
   Jenkins khud build karega, aur app refresh karne par naya build number dikhega.

## Useful commands
    docker ps                      # chaaron containers dikhata hai
    docker logs jenkins            # Jenkins ke logs
    docker compose logs backend    # (root folder se) backend ke logs
