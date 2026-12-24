# Savify
 A geospatial emergency blood donation platform connecting hospitals with compatible nearby donors.

# Why Savify exists
- Hospitals need compatible blood types fast. Manually searching for donors wastes time in critical situations.
- Savify brings Role-based access for HOSPITAL and DONOR, medical group compatibility rules and 5km radius Geospatial matching.
# Key Technical Features
1. **Geospatial Donor Matching:** Uses PostgreSQL with PostGIS extension and indexing on location to search for compatible donors within 5km radius of the hospital which makes a blood request.The code for the query is in [UserRepository.java](https://github.com/devanshkant/Savify/blob/main/savify-backend/src/main/java/com/example/savify_backend/repository/UserRepository.java)<br>
To create the database index on location, this SQL code was used:
```sql
    CREATE INDEX idx_users_location_geog 
    ON users USING GIST ((location::geography))
    WHERE role = 'DONOR' AND is_available = true;
```
2. **ABO/Rh Compatibility Matrix:** Automatically expands the requested blood types to all the medically compatible donor groups(e.g., an `AB+` request matches all 8 groups, while `O-` matches only `O-`) in [BloodRequestServiceImpl](https://github.com/devanshkant/Savify/blob/main/savify-backend/src/main/java/com/example/savify_backend/service/impl/BloodRequestServiceImpl.java).
3. **Stateless JWT & Role-based Security:** Spring Security with `BCryptPasswordEncoder`, 24-hour JWT tokens (`jjwt`), and method-level `@PreAuthorize` guards separating `HOSPITAL` and `DONOR` endpoints.
4. **Browser Geolocation & Optimistic UI:** The React frontend captures GPS coordinates on registration (with a fallback) and uses optimistic state updates with rollback when donors toggle their availability.
5. **Mail to the compatible donors in the range:** All the medically compatible donors get a mail about the request. 
# API Endpoints
- `POST /api/auth/register`: Register a `DONOR` or `HOSPITAL` with their coordinates.
- `POST /api/auth/login`: Authenticate and receive {jwt, id, role}.
- `POST /api/blood-requests/create`: Create request and match nearby eligible donors.
- `PUT /api/user/availability`: Toggle donor availability

# Getting Started
1. **Prerequisites:** Java 25, Node(v20.19+/v22.12+), PostgreSQL with PostGIS enabled. Without PostGIS, `ST_DWithin` and `geometry(Point, 4326)` will fail at startup. To enable PostGIS, run the following query in the query editor:
```sql
    CREATE EXTENSION postgis;
```
2. **Environment Variables:** 
- **savify-backend/.env:** `DATABASE_URL`, `DATABASE_PASSWORD`, `DATABASE_USERNAME`, `JWT_SECRET_KEY`(should be 32+ characters), `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`.
- **savify-frontend/.env:** `VITE_API_URL`(e.g., http://localhost:8080).
3. **Run the backend:** Navigate to savify-backend and run 
```bash   
    ./mvnw spring-boot:run  #LINUX
```
```powershell
    mvnw.cmd spring-boot:run   #WINDOWS
```

4. **Run the frontend:** Navigate to savify-frontend and run 
```bash
    npm install
```
Start Vite with 
```bash
    npm run dev
```
