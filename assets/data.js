window.AM_DATA = {
 "seed": "\n\n\nCREATE TABLE Municipio (\n id_municipio INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre VARCHAR(100) NOT NULL,\n ciudad VARCHAR(100) NOT NULL,\n UNIQUE (nombre, ciudad)\n);\n\nCREATE TABLE Arroyo (\n id_arroyo INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre VARCHAR(100) NOT NULL UNIQUE,\n longitud_km DECIMAL(6,2) NOT NULL CHECK (longitud_km > 0)\n);\n\nCREATE TABLE Punto_Muestreo (\n id_punto INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre_punto VARCHAR(100) NOT NULL,\n ubicacion VARCHAR(200) NOT NULL,\n latitud DECIMAL(9,6) NOT NULL,\n longitud DECIMAL(9,6) NOT NULL,\n id_arroyo INT NOT NULL,\n id_municipio INT NOT NULL,\n CONSTRAINT fk_pm_arroyo FOREIGN KEY (id_arroyo)\n REFERENCES Arroyo(id_arroyo) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_pm_municipio FOREIGN KEY (id_municipio)\n REFERENCES Municipio(id_municipio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Responsable (\n id_responsable INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre VARCHAR(100) NOT NULL,\n apellido VARCHAR(100) NOT NULL,\n telefono VARCHAR(20) NOT NULL,\n email VARCHAR(100) NOT NULL UNIQUE,\n cargo VARCHAR(80) NOT NULL\n);\n\nCREATE TABLE Laboratorio (\n id_laboratorio INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre VARCHAR(100) NOT NULL UNIQUE,\n direccion VARCHAR(200) NOT NULL,\n telefono VARCHAR(20) NOT NULL,\n email VARCHAR(100) NOT NULL UNIQUE,\n id_municipio INT NOT NULL,\n CONSTRAINT fk_lab_municipio FOREIGN KEY (id_municipio)\n REFERENCES Municipio(id_municipio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Muestra (\n id_muestra INTEGER PRIMARY KEY AUTOINCREMENT,\n fecha DATE NOT NULL,\n hora TIME NOT NULL,\n observaciones VARCHAR(250),\n id_punto INT NOT NULL,\n id_responsable INT NOT NULL,\n CONSTRAINT fk_muestra_punto FOREIGN KEY (id_punto)\n REFERENCES Punto_Muestreo(id_punto) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_muestra_responsable FOREIGN KEY (id_responsable)\n REFERENCES Responsable(id_responsable) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Parametro (\n id_parametro INTEGER PRIMARY KEY AUTOINCREMENT,\n nombre VARCHAR(50) NOT NULL UNIQUE,\n unidad_medida VARCHAR(20) NOT NULL,\n limite_minimo DECIMAL(6,2) NOT NULL,\n limite_maximo DECIMAL(6,2) NOT NULL,\n CONSTRAINT chk_parametro_limites CHECK (limite_minimo <= limite_maximo)\n);\n\nCREATE TABLE Resultado_Muestra (\n id_muestra INT NOT NULL,\n id_parametro INT NOT NULL,\n valor_obtenido DECIMAL(8,2) NOT NULL,\n fecha_analisis DATE NOT NULL,\n id_laboratorio INT NOT NULL,\n PRIMARY KEY (id_muestra, id_parametro),\n CONSTRAINT fk_rm_muestra FOREIGN KEY (id_muestra)\n REFERENCES Muestra(id_muestra) ON DELETE CASCADE ON UPDATE CASCADE,\n CONSTRAINT fk_rm_parametro FOREIGN KEY (id_parametro)\n REFERENCES Parametro(id_parametro) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_rm_laboratorio FOREIGN KEY (id_laboratorio)\n REFERENCES Laboratorio(id_laboratorio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nINSERT INTO Municipio (nombre, ciudad) VALUES\n('Villa Clara', 'Ciudad Aurora'),\n('Villa Verde', 'Ciudad Aurora'),\n('San Pedro', 'Ciudad del Valle'),\n('Los Pinos', 'Ciudad del Valle'),\n('Santa Rosa', 'Ciudad Primavera'),\n('El Molino', 'Ciudad Primavera'),\n('Las Flores', 'Ciudad del Lago'),\n('Monte Azul', 'Ciudad del Lago'),\n('La Ribera', 'Ciudad del Sol'),\n('Buenavista', 'Ciudad del Sol');\n\nINSERT INTO Arroyo (nombre, longitud_km) VALUES\n('Arroyo del Este', 24.00),\n('Arroyo Los Sauces', 18.00),\n('Arroyo Las Piedras', 32.50),\n('Arroyo El Molino', 15.80),\n('Arroyo Santa Rosa', 27.30),\n('Arroyo Los Pinos', 12.60),\n('Arroyo Las Flores', 21.40),\n('Arroyo Monte Azul', 35.20),\n('Arroyo La Ribera', 16.90),\n('Arroyo Cristal', 10.50);\n\nINSERT INTO Punto_Muestreo\n(nombre_punto, ubicacion, latitud, longitud,\n id_arroyo, id_municipio) VALUES\n('Puente Central', 'Junto al puente central',\n -34.600000, -58.450000, 1, 1),\n('Pasarela Sur', 'Debajo de la pasarela peatonal',\n -34.630000, -58.470000, 1, 2),\n('Parque Los Sauces', 'Frente al acceso del parque',\n -34.650000, -58.490000, 2, 2),\n('Puente Las Piedras', 'A 200 metros del puente',\n -34.670000, -58.510000, 3, 3),\n('Camino del Molino', 'Al final del camino rural',\n -34.690000, -58.530000, 4, 6),\n('Reserva Santa Rosa', 'Entrada de la reserva',\n -34.710000, -58.550000, 5, 5),\n('Sendero Los Pinos', 'Junto al sendero principal',\n -34.730000, -58.570000, 6, 4),\n('Pasarela Las Flores', 'Frente a la plaza',\n -34.750000, -58.590000, 7, 7),\n('Mirador Monte Azul', 'Debajo del mirador',\n -34.770000, -58.610000, 8, 8),\n('Costanera La Ribera', 'Acceso a la costanera',\n -34.790000, -58.630000, 9, 9);\n \n INSERT INTO Responsable\n(nombre, apellido, telefono, email, cargo) VALUES\n('Ana', 'Perez', '1100000001',\n 'ana@example.com', 'Tecnica ambiental'),\n('Luis', 'Gomez', '1100000002',\n 'luis@example.com', 'Inspector ambiental'),\n('Carla', 'Lopez', '1100000003',\n 'carla@example.com', 'Tecnica de muestreo'),\n('Diego', 'Martinez', '1100000004',\n 'diego@example.com', 'Inspector ambiental'),\n('Sofia', 'Fernandez', '1100000005',\n 'sofia@example.com', 'Coordinadora de campo'),\n('Martin', 'Rodriguez', '1100000006',\n 'martin@example.com', 'Tecnico ambiental'),\n('Valentina', 'Garcia', '1100000007',\n 'valentina@example.com', 'Tecnica de muestreo'),\n('Pablo', 'Torres', '1100000008',\n 'pablo@example.com', 'Inspector ambiental'),\n('Lucia', 'Ramirez', '1100000009',\n 'lucia@example.com', 'Coordinadora de campo'),\n('Nicolas', 'Diaz', '1100000010',\n 'nicolas@example.com', 'Tecnico ambiental');\n \n INSERT INTO Laboratorio\n(nombre, direccion, telefono, email, id_municipio) VALUES\n('Laboratorio Ambiental Norte', 'Calle Uno 120',\n '1100000101', 'labnorte@example.com', 1),\n('Laboratorio Ambiental Sur', 'Calle Dos 240',\n '1100000102', 'labsur@example.com', 2),\n('Laboratorio del Valle', 'Avenida Central 350',\n '1100000103', 'labvalle@example.com', 3),\n('Laboratorio Los Pinos', 'Calle Bosque 410',\n '1100000104', 'labpinos@example.com', 4),\n('Laboratorio Santa Rosa', 'Avenida Rosa 520',\n '1100000105', 'labrosa@example.com', 5),\n('Laboratorio El Molino', 'Camino Rural 630',\n '1100000106', 'labmolino@example.com', 6),\n('Laboratorio Las Flores', 'Calle Jardin 740',\n '1100000107', 'labflores@example.com', 7),\n('Laboratorio Monte Azul', 'Avenida Monte 850',\n '1100000108', 'labmonte@example.com', 8),\n('Laboratorio La Ribera', 'Calle Costanera 960',\n '1100000109', 'labribera@example.com', 9),\n('Laboratorio Buenavista', 'Avenida Mirador 1070',\n '1100000110', 'labbuenavista@example.com', 10);\n \n INSERT INTO Parametro\n(nombre, unidad_medida, limite_minimo, limite_maximo) VALUES\n('pH', 'Sin unidad', 6.50, 8.50),\n('Temperatura', 'Celsius', 10.00, 30.00),\n('Turbidez', 'NTU', 0.00, 10.00),\n('Oxigeno disuelto', 'mg/L', 5.00, 12.00),\n('Conductividad', 'uS/cm', 100.00, 1500.00),\n('Nitratos', 'mg/L', 0.00, 10.00),\n('Fosfatos', 'mg/L', 0.00, 0.50),\n('Solidos disueltos', 'mg/L', 0.00, 1000.00),\n('Amonio', 'mg/L', 0.00, 0.50),\n('Cloruros', 'mg/L', 0.00, 250.00);\n\nINSERT INTO Muestra\n(fecha, hora, observaciones, id_punto, id_responsable) VALUES\n('2026-06-10', '08:30:00', 'Agua sin residuos visibles', 1, 1),\n('2026-07-15', '09:00:00', 'Agua turbia despues de lluvia', 1, 1),\n('2026-08-02', '10:15:00', 'Residuos en la orilla', 2, 2),\n('2026-09-03', '11:00:00', 'Agua con coloracion oscura', 3, 1),\n('2026-09-20', '08:45:00', 'Caudal bajo', 4, 3),\n('2026-10-05', '09:30:00', 'Espuma en la superficie', 5, 4),\n('2026-10-12', '10:00:00', 'Agua transparente', 6, 5),\n('2026-10-20', '11:15:00', 'Presencia de hojas', 7, 6),\n('2026-11-01', '08:00:00', 'Sin cambios visibles', 8, 7),\n('2026-11-05', '09:45:00', 'Olor intenso', 9, 8),\n('2026-11-10', '10:30:00', 'Sedimentos visibles', 10, 9),\n('2026-11-15', '11:00:00', 'Control del puente central', 1, 2),\n('2026-11-20', '08:15:00', 'Control de pasarela sur', 2, 3),\n('2026-11-25', '09:00:00', 'Muestra despues de limpieza', 3, 4),\n('2026-12-01', '10:15:00', 'Control de caudal bajo', 4, 5),\n('2026-12-02', '11:30:00', 'Persistencia de espuma', 5, 6),\n('2026-12-03', '08:30:00', 'Control de reserva', 6, 7),\n('2026-12-04', '09:15:00', 'Agua con restos vegetales', 7, 8),\n('2026-12-05', '10:00:00', 'Control de pasarela', 8, 9),\n('2026-12-06', '11:45:00', 'Control de olor y color', 9, 1);\n\nINSERT INTO Resultado_Muestra\n(id_muestra, id_parametro, valor_obtenido,\n fecha_analisis, id_laboratorio) VALUES\n(1, 1, 7.20, '2026-06-11', 1),\n(1, 3, 4.80, '2026-06-11', 2),\n(2, 1, 6.20, '2026-07-16', 1),\n(2, 3, 12.80, '2026-07-16', 2),\n(3, 2, 21.00, '2026-08-03', 2),\n(3, 4, 4.20, '2026-08-03', 3),\n(4, 2, 32.40, '2026-09-04', 2),\n(4, 4, 7.50, '2026-09-04', 3),\n(5, 5, 850.00, '2026-09-21', 3),\n(5, 6, 12.50, '2026-09-21', 4),\n(6, 5, 1700.00, '2026-10-06', 4),\n(6, 6, 5.30, '2026-10-06', 5),\n(7, 7, 0.20, '2026-10-13', 5),\n(7, 8, 650.00, '2026-10-13', 6),\n(8, 7, 0.80, '2026-10-21', 6),\n(8, 8, 1250.00, '2026-10-21', 7),\n(9, 9, 0.15, '2026-11-02', 7),\n(9, 10, 180.00, '2026-11-02', 8),\n(10, 9, 0.90, '2026-11-06', 8),\n(10, 10, 310.00, '2026-11-06', 9),\n(11, 1, 8.50, '2026-11-11', 9),\n(11, 3, 10.00, '2026-11-11', 1),\n(12, 1, 7.60, '2026-11-16', 1),\n(12, 3, 6.20, '2026-11-16', 2),\n(13, 2, 30.00, '2026-11-21', 2),\n(13, 4, 5.00, '2026-11-21', 3),\n(14, 2, 23.50, '2026-11-26', 3),\n(14, 4, 8.20, '2026-11-26', 4),\n(15, 5, 1500.00, '2026-12-02', 4),\n(15, 6, 10.00, '2026-12-02', 5),\n(16, 5, 1100.00, '2026-12-03', 5),\n(16, 6, 7.80, '2026-12-03', 6),\n(17, 7, 0.50, '2026-12-04', 6),\n(17, 8, 1000.00, '2026-12-04', 7),\n(18, 7, 0.30, '2026-12-05', 7),\n(18, 8, 720.00, '2026-12-05', 8),\n(19, 9, 0.50, '2026-12-06', 8),\n(19, 10, 250.00, '2026-12-06', 9),\n(20, 9, 0.25, '2026-12-07', 9),\n(20, 10, 190.00, '2026-12-07', 1);\n",
 "originals": [
  {
   "id": "C1",
   "title": "Consulta 1 · Alertas de parámetros fuera de rango",
   "screen": "Pantalla 1",
   "sql": "SELECT\n    m.id_muestra,\n    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,\n    a.nombre AS arroyo,\n    p.nombre AS parametro,\n    CONCAT(rm.valor_obtenido, ' ', p.unidad_medida) AS valor_unidad,\n    CONCAT(p.limite_minimo, ' – ', p.limite_maximo) AS intervalo,\n    l.nombre AS laboratorio,\n    CASE\n        WHEN rm.valor_obtenido < p.limite_minimo THEN 'Bajo'\n        ELSE 'Alto'\n    END AS estado\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nWHERE rm.valor_obtenido < p.limite_minimo\n   OR rm.valor_obtenido > p.limite_maximo\nORDER BY m.id_muestra, p.id_parametro\nLIMIT 6 OFFSET 0;"
  },
  {
   "id": "C2",
   "title": "Consulta 2 · Directorio de puntos de muestreo",
   "screen": "Pantalla 2",
   "sql": "SELECT\n    pm.id_punto,\n    pm.nombre_punto,\n    pm.ubicacion,\n    CONCAT('Lat. ', pm.latitud, ' / Long. ', pm.longitud) AS coordenadas,\n    a.nombre AS arroyo,\n    mu.nombre AS municipio,\n    mu.ciudad\nFROM Punto_Muestreo pm\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nORDER BY pm.id_punto\nLIMIT 6 OFFSET 0;"
  },
  {
   "id": "C3",
   "title": "Consulta 3 · Estadísticas por arroyo y parámetro",
   "screen": "Pantalla 3",
   "sql": "SELECT\n    a.nombre AS arroyo,\n    p.nombre AS parametro,\n    p.unidad_medida,\n    COUNT(*) AS total_analisis,\n    ROUND(AVG(rm.valor_obtenido), 2) AS promedio_valor,\n    MIN(rm.valor_obtenido) AS valor_minimo,\n    MAX(rm.valor_obtenido) AS valor_maximo\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nGROUP BY\n    a.id_arroyo,\n    a.nombre,\n    p.id_parametro,\n    p.nombre,\n    p.unidad_medida\nORDER BY a.id_arroyo, p.id_parametro\nLIMIT 6 OFFSET 0;"
  },
  {
   "id": "C4a",
   "title": "Consulta 4 · Trazabilidad (tabla)",
   "screen": "Pantalla 4",
   "sql": "SELECT\n    m.id_muestra,\n    m.fecha AS fecha_toma,\n    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    p.nombre AS parametro,\n    l.nombre AS laboratorio,\n    ml.nombre AS municipio_laboratorio\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio ml ON l.id_municipio = ml.id_municipio\nORDER BY m.id_muestra, rm.id_parametro\nLIMIT 6 OFFSET 0;"
  },
  {
   "id": "C4b",
   "title": "Consulta 4 · Detalle del resultado seleccionado",
   "screen": "Pantalla 4",
   "sql": "SELECT\n    m.id_muestra,\n    p.nombre AS parametro,\n    a.nombre AS arroyo,\n    m.hora AS hora_toma,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    l.nombre AS laboratorio,\n    ml.nombre AS municipio_laboratorio,\n    rm.fecha_analisis,\n    rm.valor_obtenido,\n    m.observaciones\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio ml ON l.id_municipio = ml.id_municipio\nWHERE rm.id_muestra = 1\n  AND rm.id_parametro = 1;"
  },
  {
   "id": "C5a",
   "title": "Consulta 5 · Ficha de la muestra",
   "screen": "Pantalla 5",
   "sql": "SELECT\n    m.id_muestra,\n    m.fecha AS fecha_toma,\n    m.hora,\n    pm.nombre_punto,\n    mu.nombre AS municipio,\n    a.nombre AS arroyo,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    m.observaciones\nFROM Muestra m\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nWHERE m.id_muestra = 2;"
  },
  {
   "id": "C5b",
   "title": "Consulta 5 · Parámetros y estado de la muestra",
   "screen": "Pantalla 5",
   "sql": "SELECT\n    p.nombre AS parametro,\n    rm.valor_obtenido,\n    p.unidad_medida,\n    p.limite_minimo,\n    p.limite_maximo,\n    CASE\n        WHEN rm.valor_obtenido < p.limite_minimo\n          OR rm.valor_obtenido > p.limite_maximo\n        THEN 'Fuera de rango'\n        ELSE 'Dentro de rango'\n    END AS estado_parametro\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.id_muestra = 2\nORDER BY p.nombre;"
  }
 ],
 "bank": [
  {
   "id": "A1",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Listar todos los arroyos, del más largo al más corto.",
   "sql": "SELECT nombre, longitud_km\nFROM Arroyo\nORDER BY longitud_km DESC;",
   "tip": "ORDER BY ordena. DESC = de mayor a menor; ASC (o nada) = de menor a mayor.",
   "rows": 10
  },
  {
   "id": "A2",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar los arroyos que miden más de 20 km.",
   "sql": "SELECT nombre, longitud_km\nFROM Arroyo\nWHERE longitud_km > 20;",
   "tip": "WHERE filtra filas. Puedes usar >, <, >=, <=, = y <> (distinto).",
   "rows": 5
  },
  {
   "id": "A3",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar los responsables cuyo cargo es «Inspector ambiental».",
   "sql": "SELECT nombre, apellido, cargo\nFROM Responsable\nWHERE cargo = 'Inspector ambiental';",
   "tip": "El texto va entre comillas simples ' '.",
   "rows": 3
  },
  {
   "id": "A4",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar los municipios que pertenecen a «Ciudad del Valle».",
   "sql": "SELECT id_municipio, nombre, ciudad\nFROM Municipio\nWHERE ciudad = 'Ciudad del Valle';",
   "tip": "Igual que A3, pero sobre otra tabla.",
   "rows": 2
  },
  {
   "id": "A5",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar las muestras tomadas en noviembre de 2026.",
   "sql": "SELECT id_muestra, fecha, hora, observaciones\nFROM Muestra\nWHERE fecha BETWEEN '2026-11-01' AND '2026-11-30'\nORDER BY fecha;",
   "tip": "BETWEEN incluye los dos extremos. Las fechas van como texto 'AAAA-MM-DD'.",
   "rows": 6
  },
  {
   "id": "A6",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar las muestras cuyas observaciones mencionan «agua».",
   "sql": "SELECT id_muestra, observaciones\nFROM Muestra\nWHERE observaciones LIKE '%agua%';",
   "tip": "LIKE busca dentro del texto. % significa «cualquier cosa». '%agua%' = contiene «agua».",
   "rows": 5
  },
  {
   "id": "A7",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "¿Cuántas muestras hay registradas?",
   "sql": "SELECT COUNT(*) AS total_muestras\nFROM Muestra;",
   "tip": "COUNT(*) cuenta filas. AS le pone un nombre a la columna del resultado.",
   "rows": 1
  },
  {
   "id": "A8",
   "sec": "A",
   "secName": "Una sola tabla",
   "ask": "Mostrar los parámetros cuyo límite máximo es 10 o menos.",
   "sql": "SELECT nombre, unidad_medida, limite_minimo, limite_maximo\nFROM Parametro\nWHERE limite_maximo <= 10;",
   "tip": "Filtro numérico simple.",
   "rows": 5
  },
  {
   "id": "B1",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "¿Cuántos municipios hay en cada ciudad?",
   "sql": "SELECT ciudad, COUNT(*) AS total_municipios\nFROM Municipio\nGROUP BY ciudad;",
   "tip": "GROUP BY junta las filas que tienen el mismo valor y COUNT cuenta cuántas hay en cada grupo.",
   "rows": 5
  },
  {
   "id": "B2",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "¿Cuántas muestras recolectó cada responsable? (de más a menos)",
   "sql": "SELECT r.nombre, r.apellido, COUNT(m.id_muestra) AS total_muestras\nFROM Responsable r\nJOIN Muestra m ON m.id_responsable = r.id_responsable\nGROUP BY r.id_responsable, r.nombre, r.apellido\nORDER BY total_muestras DESC;",
   "tip": "JOIN une las dos tablas por su clave; GROUP BY agrupa por persona.",
   "rows": 9
  },
  {
   "id": "B3",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "Mostrar solo los responsables que recolectaron más de 2 muestras.",
   "sql": "SELECT r.nombre, r.apellido, COUNT(m.id_muestra) AS total_muestras\nFROM Responsable r\nJOIN Muestra m ON m.id_responsable = r.id_responsable\nGROUP BY r.id_responsable, r.nombre, r.apellido\nHAVING COUNT(m.id_muestra) > 2;",
   "tip": "HAVING filtra grupos ya contados. WHERE no sirve con COUNT/AVG; para eso está HAVING.",
   "rows": 1
  },
  {
   "id": "B4",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "Promedio, mínimo y máximo del valor obtenido por cada parámetro.",
   "sql": "SELECT p.nombre AS parametro,\n       COUNT(*) AS analisis,\n       ROUND(AVG(rm.valor_obtenido), 2) AS promedio,\n       MIN(rm.valor_obtenido) AS minimo,\n       MAX(rm.valor_obtenido) AS maximo\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nGROUP BY p.id_parametro, p.nombre\nORDER BY p.id_parametro;",
   "tip": "AVG = promedio, MIN = menor, MAX = mayor. ROUND(x, 2) redondea a 2 decimales.",
   "rows": 10
  },
  {
   "id": "B5",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "¿Cuántos puntos de muestreo tiene cada arroyo? (incluir los que tienen 0)",
   "sql": "SELECT a.nombre AS arroyo, COUNT(pm.id_punto) AS total_puntos\nFROM Arroyo a\nLEFT JOIN Punto_Muestreo pm ON pm.id_arroyo = a.id_arroyo\nGROUP BY a.id_arroyo, a.nombre\nORDER BY total_puntos DESC, a.nombre;",
   "tip": "LEFT JOIN conserva todos los arroyos aunque no tengan puntos. Con JOIN normal, el Arroyo Cristal (0 puntos) desaparecería.",
   "rows": 10
  },
  {
   "id": "B6",
   "sec": "B",
   "secName": "Contar y agrupar",
   "ask": "¿Cuántas muestras se tomaron en cada municipio? (consulta complementaria 1)",
   "sql": "SELECT mu.nombre AS municipio, mu.ciudad, COUNT(m.id_muestra) AS total_muestras\nFROM Municipio mu\nLEFT JOIN Punto_Muestreo pm ON mu.id_municipio = pm.id_municipio\nLEFT JOIN Muestra m ON pm.id_punto = m.id_punto\nGROUP BY mu.id_municipio, mu.nombre, mu.ciudad\nORDER BY total_muestras DESC, mu.nombre;",
   "tip": "Esta ya está en su documento. Recorre Municipio → Punto_Muestreo → Muestra.",
   "rows": 10
  },
  {
   "id": "C1",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "Mostrar cada muestra con el nombre de su punto y de su arroyo.",
   "sql": "SELECT m.id_muestra, m.fecha, pm.nombre_punto, a.nombre AS arroyo\nFROM Muestra m\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nORDER BY m.id_muestra;",
   "tip": "Muestra no tiene el arroyo; hay que pasar por Punto_Muestreo (camino: Muestra → Punto_Muestreo → Arroyo).",
   "rows": 20
  },
  {
   "id": "C2",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "Mostrar todos los resultados de pH con su muestra y su arroyo.",
   "sql": "SELECT m.id_muestra, a.nombre AS arroyo, rm.valor_obtenido\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nWHERE p.nombre = 'pH'\nORDER BY m.id_muestra;",
   "tip": "Se filtra por el nombre del parámetro en la tabla Parametro.",
   "rows": 4
  },
  {
   "id": "C3",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "Mostrar las muestras que tomó Ana Perez.",
   "sql": "SELECT m.id_muestra, m.fecha, pm.nombre_punto\nFROM Muestra m\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nWHERE r.nombre = 'Ana' AND r.apellido = 'Perez';",
   "tip": "AND exige que se cumplan las dos condiciones.",
   "rows": 4
  },
  {
   "id": "C4",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "Mostrar los análisis que hizo el «Laboratorio Ambiental Norte».",
   "sql": "SELECT rm.id_muestra, p.nombre AS parametro, rm.valor_obtenido, rm.fecha_analisis\nFROM Resultado_Muestra rm\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE l.nombre = 'Laboratorio Ambiental Norte'\nORDER BY rm.id_muestra;",
   "tip": "Resultado_Muestra tiene la FK id_laboratorio, así que se une directo.",
   "rows": 5
  },
  {
   "id": "C5",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "¿Cuántos análisis hizo cada laboratorio? (consulta complementaria 2)",
   "sql": "SELECT l.nombre AS laboratorio, mu.nombre AS municipio_laboratorio, COUNT(*) AS total_analisis\nFROM Resultado_Muestra rm\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio mu ON l.id_municipio = mu.id_municipio\nGROUP BY l.id_laboratorio, l.nombre, mu.nombre\nORDER BY total_analisis DESC, l.nombre;",
   "tip": "Esta ya está en su documento.",
   "rows": 9
  },
  {
   "id": "C6",
   "sec": "C",
   "secName": "Unir tablas (JOIN)",
   "ask": "Mostrar los laboratorios que no hicieron ningún análisis.",
   "sql": "SELECT l.nombre\nFROM Laboratorio l\nLEFT JOIN Resultado_Muestra rm ON rm.id_laboratorio = l.id_laboratorio\nWHERE rm.id_muestra IS NULL;",
   "tip": "LEFT JOIN + IS NULL = «los que no tienen pareja» en la otra tabla.",
   "rows": 1
  },
  {
   "id": "D1",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 1, página 2 de alertas (de la alerta 7 en adelante).",
   "sql": "SELECT m.id_muestra, pm.nombre_punto, p.nombre AS parametro, rm.valor_obtenido,\n       CASE WHEN rm.valor_obtenido < p.limite_minimo THEN 'Bajo' ELSE 'Alto' END AS estado\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.valor_obtenido < p.limite_minimo\n   OR rm.valor_obtenido > p.limite_maximo\nORDER BY m.id_muestra, p.id_parametro\nLIMIT 6 OFFSET 6;",
   "tip": "Solo cambia OFFSET: 0 = página 1, 6 = página 2, 12 = página 3 (OFFSET = (página − 1) × 6).",
   "rows": 4
  },
  {
   "id": "D2",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 1, solo las alertas «Alto» (valor por encima del máximo).",
   "sql": "SELECT m.id_muestra, pm.nombre_punto, p.nombre AS parametro,\n       rm.valor_obtenido, p.limite_maximo\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.valor_obtenido > p.limite_maximo\nORDER BY m.id_muestra;",
   "tip": "Se queda solo con la mitad del OR. Para «Bajo», usar rm.valor_obtenido < p.limite_minimo.",
   "rows": 8
  },
  {
   "id": "D3",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 1, solo las alertas del «Arroyo del Este».",
   "sql": "SELECT m.id_muestra, pm.nombre_punto, a.nombre AS arroyo, p.nombre AS parametro,\n       rm.valor_obtenido,\n       CASE WHEN rm.valor_obtenido < p.limite_minimo THEN 'Bajo' ELSE 'Alto' END AS estado\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE (rm.valor_obtenido < p.limite_minimo OR rm.valor_obtenido > p.limite_maximo)\n  AND a.nombre = 'Arroyo del Este'\nORDER BY m.id_muestra;",
   "tip": "¡OJO con los paréntesis! Sin ellos, el AND se aplica solo a la segunda parte del OR y el resultado sale mal.",
   "rows": 3
  },
  {
   "id": "D4",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 2, solo los puntos del municipio «Villa Verde».",
   "sql": "SELECT pm.id_punto, pm.nombre_punto, pm.ubicacion,\n       a.nombre AS arroyo, mu.nombre AS municipio, mu.ciudad\nFROM Punto_Muestreo pm\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nWHERE mu.nombre = 'Villa Verde'\nORDER BY pm.id_punto;",
   "tip": "Se agrega WHERE antes del ORDER BY. Para filtrar por arroyo: WHERE a.nombre = '...'.",
   "rows": 2
  },
  {
   "id": "D5",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 3, estadísticas solo del parámetro pH.",
   "sql": "SELECT a.nombre AS arroyo, COUNT(*) AS total_analisis,\n       ROUND(AVG(rm.valor_obtenido), 2) AS promedio_valor,\n       MIN(rm.valor_obtenido) AS valor_minimo, MAX(rm.valor_obtenido) AS valor_maximo\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE p.nombre = 'pH'\nGROUP BY a.id_arroyo, a.nombre\nORDER BY a.id_arroyo;",
   "tip": "El WHERE va ANTES del GROUP BY (filtra filas antes de agrupar).",
   "rows": 2
  },
  {
   "id": "D6",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 3, arroyos cuyo promedio de temperatura supera 25 °C.",
   "sql": "SELECT a.nombre AS arroyo, ROUND(AVG(rm.valor_obtenido), 2) AS promedio_temp\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE p.nombre = 'Temperatura'\nGROUP BY a.id_arroyo, a.nombre\nHAVING AVG(rm.valor_obtenido) > 25;",
   "tip": "WHERE elige el parámetro (antes de agrupar); HAVING filtra por el promedio (después de agrupar).",
   "rows": 2
  },
  {
   "id": "D7",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 4, trazabilidad solo de las muestras de un responsable (Carla Lopez).",
   "sql": "SELECT m.id_muestra, m.fecha AS fecha_toma, pm.nombre_punto,\n       CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n       p.nombre AS parametro, l.nombre AS laboratorio\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nWHERE r.apellido = 'Lopez'\nORDER BY m.id_muestra, rm.id_parametro;",
   "tip": "CONCAT une textos: nombre + espacio + apellido.",
   "rows": 4
  },
  {
   "id": "D8",
   "sec": "D",
   "secName": "Adaptar sus 5 consultas",
   "ask": "Consulta 5, ver los parámetros de la muestra 4 en lugar de la 2.",
   "sql": "SELECT p.nombre AS parametro, rm.valor_obtenido, p.unidad_medida,\n       p.limite_minimo, p.limite_maximo,\n       CASE\n         WHEN rm.valor_obtenido < p.limite_minimo\n           OR rm.valor_obtenido > p.limite_maximo THEN 'Fuera de rango'\n         ELSE 'Dentro de rango'\n       END AS estado_parametro\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.id_muestra = 4\nORDER BY p.nombre;",
   "tip": "Solo se cambia el número del WHERE. Cambiarlo también en la primera parte (la ficha de la muestra).",
   "rows": 2
  },
  {
   "id": "E1",
   "sec": "E",
   "secName": "Extras",
   "ask": "¿Cuál es el valor de turbidez más alto y en qué muestra se obtuvo?",
   "sql": "SELECT rm.id_muestra, rm.valor_obtenido\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE p.nombre = 'Turbidez'\nORDER BY rm.valor_obtenido DESC\nLIMIT 1;",
   "tip": "Ordenar de mayor a menor y quedarse con 1 = «el más alto».",
   "rows": 1
  },
  {
   "id": "E2",
   "sec": "E",
   "secName": "Extras",
   "ask": "¿Qué parámetros todavía no tienen ningún resultado?",
   "sql": "SELECT p.nombre\nFROM Parametro p\nLEFT JOIN Resultado_Muestra rm ON rm.id_parametro = p.id_parametro\nWHERE rm.id_muestra IS NULL;",
   "tip": "Mismo truco que C6: LEFT JOIN + IS NULL.",
   "rows": 0
  },
  {
   "id": "E3",
   "sec": "E",
   "secName": "Extras",
   "ask": "¿Cuántas alertas (fuera de rango) hay en total?",
   "sql": "SELECT COUNT(*) AS total_alertas\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.valor_obtenido < p.limite_minimo\n   OR rm.valor_obtenido > p.limite_maximo;",
   "tip": "Es la consulta 1 pero contando en vez de listar.",
   "rows": 1
  },
  {
   "id": "E4",
   "sec": "E",
   "secName": "Extras",
   "ask": "¿Cuántas alertas hay por arroyo?",
   "sql": "SELECT a.nombre AS arroyo, COUNT(*) AS alertas\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nWHERE rm.valor_obtenido < p.limite_minimo\n   OR rm.valor_obtenido > p.limite_maximo\nGROUP BY a.id_arroyo, a.nombre\nORDER BY alertas DESC;",
   "tip": "Une la consulta 1 (filtro de alertas) con la idea de la consulta 3 (agrupar por arroyo).",
   "rows": 6
  },
  {
   "id": "F1",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "Insertar un municipio nuevo.",
   "sql": "INSERT INTO Municipio (nombre, ciudad)\nVALUES ('San Martin', 'Ciudad Aurora');",
   "tip": "No se pone id_municipio: AUTO_INCREMENT lo genera solo.",
   "rows": null
  },
  {
   "id": "F2",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "Cambiar la ciudad de ese municipio.",
   "sql": "UPDATE Municipio\nSET ciudad = 'Ciudad del Sol'\nWHERE nombre = 'San Martin';",
   "tip": "¡Siempre con WHERE! Sin WHERE se cambian TODAS las filas.",
   "rows": null
  },
  {
   "id": "F3",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "Borrar ese municipio.",
   "sql": "DELETE FROM Municipio\nWHERE nombre = 'San Martin';",
   "tip": "¡Siempre con WHERE! Sin WHERE se borra toda la tabla.",
   "rows": null
  },
  {
   "id": "F4",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "Registrar una muestra nueva en el punto 1, tomada por el responsable 2.",
   "sql": "INSERT INTO Muestra (fecha, hora, observaciones, id_punto, id_responsable)\nVALUES ('2026-12-14', '09:00:00', 'Muestra de prueba', 1, 2);",
   "tip": "id_punto e id_responsable deben existir (son FK); si pones 99 da error 1452.",
   "rows": null
  },
  {
   "id": "F5",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "Registrar el resultado de pH de esa muestra nueva (la 21).",
   "sql": "INSERT INTO Resultado_Muestra (id_muestra, id_parametro, valor_obtenido, fecha_analisis, id_laboratorio)\nVALUES (21, 1, 7.10, '2026-12-15', 1);",
   "tip": "Ejecuta primero F4 para que exista la muestra 21 (si no, falla la clave foránea). Si repites la misma muestra y el mismo parámetro da error 1062 (clave primaria compuesta duplicada).",
   "rows": null
  },
  {
   "id": "F6",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "¿Qué pasa si borras un arroyo que tiene puntos de muestreo?",
   "sql": "DELETE FROM Arroyo WHERE id_arroyo = 1;",
   "tip": "Da ERROR 1451 por ON DELETE RESTRICT: la base protege los datos en uso. Es lo esperado.",
   "rows": null
  },
  {
   "id": "F7",
   "sec": "F",
   "secName": "CRUD: insertar, modificar, borrar",
   "ask": "¿Qué pasa si borras una muestra que tiene resultados?",
   "sql": "DELETE FROM Muestra WHERE id_muestra = 21;",
   "tip": "Se borran también sus resultados, gracias a ON DELETE CASCADE (la entidad débil no existe sin su muestra).",
   "rows": null
  }
 ],
 "theory": [
  {
   "q": "¿Qué es una clave primaria (PK)?",
   "a": "Es la columna que identifica cada fila sin repetirse, como id_muestra."
  },
  {
   "q": "¿Qué es una clave foránea (FK)?",
   "a": "Es una columna que apunta a la PK de otra tabla. Por ejemplo, Muestra.id_punto apunta a Punto_Muestreo.id_punto."
  },
  {
   "q": "¿Qué hace un JOIN?",
   "a": "Une filas de dos tablas cuando sus claves coinciden (lo que va después de ON)."
  },
  {
   "q": "¿Diferencia entre JOIN y LEFT JOIN?",
   "a": "JOIN solo trae las filas que tienen pareja. LEFT JOIN trae todas las de la tabla izquierda, aunque no tengan pareja (con NULL)."
  },
  {
   "q": "¿Diferencia entre WHERE y HAVING?",
   "a": "WHERE filtra filas antes de agrupar. HAVING filtra grupos después del GROUP BY y se usa con COUNT, AVG, etc."
  },
  {
   "q": "¿Para qué sirve GROUP BY?",
   "a": "Junta las filas con el mismo valor para calcular un total por grupo (por arroyo, por parámetro…)."
  },
  {
   "q": "¿Qué hace CASE?",
   "a": "Es un «si… entonces… si no…» dentro de la consulta. Con él clasificamos los valores en Bajo/Alto o Dentro/Fuera de rango."
  },
  {
   "q": "¿Para qué sirven LIMIT y OFFSET?",
   "a": "Para paginar. LIMIT dice cuántas filas traer y OFFSET cuántas saltar."
  },
  {
   "q": "¿Qué es un alias?",
   "a": "Un nombre corto para una tabla (Muestra m) o una columna (AS arroyo), para escribir menos y que se lea mejor."
  },
  {
   "q": "¿Por qué Municipio aparece dos veces en la consulta 4?",
   "a": "Porque se usa para dos cosas: el municipio del punto (mu) y el del laboratorio (ml). Cada uso lleva su propio alias."
  },
  {
   "q": "¿Por qué Resultado_Muestra es una entidad débil?",
   "a": "Porque no existe sin su muestra. Su PK es compuesta: (id_muestra, id_parametro)."
  },
  {
   "q": "¿Qué es ON DELETE CASCADE y RESTRICT?",
   "a": "CASCADE: al borrar la muestra, se borran sus resultados. RESTRICT: no deja borrar un arroyo, municipio, etc. que se esté usando."
  },
  {
   "q": "¿Qué es CRUD?",
   "a": "Create, Read, Update, Delete, es decir: INSERT, SELECT, UPDATE y DELETE."
  },
  {
   "q": "¿Cuántas alertas hay?",
   "a": "10 resultados fuera de rango, que dan 2 páginas de 6 (6 + 4)."
  }
 ],
 "errors": [
  {
   "code": "1046",
   "msg": "No database selected",
   "fix": "Falta elegir la base. Ejecuta USE monitoreo_arroyos; primero."
  },
  {
   "code": "1054",
   "msg": "Unknown column 'x' in 'field list'",
   "fix": "Nombre de columna mal escrito o alias que no existe. Revisa el mapa de tablas (sección 3)."
  },
  {
   "code": "1052",
   "msg": "Column 'nombre' in field list is ambiguous",
   "fix": "Varias tablas tienen «nombre». Ponle el alias delante: a.nombre, p.nombre."
  },
  {
   "code": "1064",
   "msg": "You have an error in your SQL syntax",
   "fix": "Falta una coma, sobra una coma antes de FROM, falta una comilla o el orden de las cláusulas está mal."
  },
  {
   "code": "1146",
   "msg": "Table '…' doesn't exist",
   "fix": "Nombre de tabla mal escrito (son con mayúscula y guion bajo: Punto_Muestreo)."
  },
  {
   "code": "1175",
   "msg": "You are using safe update mode",
   "fix": "Workbench no deja UPDATE/DELETE sin clave. Ejecuta SET SQL_SAFE_UPDATES = 0; y repite."
  },
  {
   "code": "1451",
   "msg": "Cannot delete or update a parent row",
   "fix": "Intentas borrar algo que otra tabla usa (ON DELETE RESTRICT). Es correcto que falle: explícalo."
  },
  {
   "code": "1452",
   "msg": "Cannot add or update a child row",
   "fix": "El id de la FK no existe (por ejemplo, id_punto = 99)."
  },
  {
   "code": "1062",
   "msg": "Duplicate entry",
   "fix": "Repetiste una clave primaria o un valor UNIQUE."
  }
 ],
 "words": [
  {
   "say": "mostrar, listar, ver",
   "sql": "SELECT columnas FROM tabla"
  },
  {
   "say": "que, cuyo, donde, solo los de…",
   "sql": "WHERE condición"
  },
  {
   "say": "y / o",
   "sql": "AND / OR (si mezclas los dos, usa paréntesis)"
  },
  {
   "say": "contiene, empieza con",
   "sql": "LIKE '%texto%' / LIKE 'texto%'"
  },
  {
   "say": "entre … y …",
   "sql": "BETWEEN x AND y"
  },
  {
   "say": "ordenado, de mayor a menor",
   "sql": "ORDER BY columna DESC"
  },
  {
   "say": "cuántos, total de",
   "sql": "COUNT(*)"
  },
  {
   "say": "promedio / menor / mayor / suma",
   "sql": "AVG( ) / MIN( ) / MAX( ) / SUM( )"
  },
  {
   "say": "por cada…, por…",
   "sql": "GROUP BY …"
  },
  {
   "say": "solo los grupos que tengan más de…",
   "sql": "HAVING COUNT(*) > n"
  },
  {
   "say": "el más alto / los 3 primeros",
   "sql": "ORDER BY … DESC LIMIT 1 / LIMIT 3"
  },
  {
   "say": "página 2",
   "sql": "LIMIT 6 OFFSET 6"
  },
  {
   "say": "incluyendo los que no tienen…",
   "sql": "LEFT JOIN"
  },
  {
   "say": "los que no tienen ninguno",
   "sql": "LEFT JOIN … WHERE x IS NULL"
  }
 ],
 "joins": "JOIN Muestra m          ON rm.id_muestra     = m.id_muestra\nJOIN Parametro p        ON rm.id_parametro   = p.id_parametro\nJOIN Laboratorio l      ON rm.id_laboratorio = l.id_laboratorio\nJOIN Punto_Muestreo pm  ON m.id_punto        = pm.id_punto\nJOIN Responsable r      ON m.id_responsable  = r.id_responsable\nJOIN Arroyo a           ON pm.id_arroyo      = a.id_arroyo\nJOIN Municipio mu       ON pm.id_municipio   = mu.id_municipio\nJOIN Municipio ml       ON l.id_municipio    = ml.id_municipio"
};
window.AM_DATA.fullScript = "CREATE DATABASE monitoreo_arroyos;\nUSE monitoreo_arroyos;\n\nCREATE TABLE Municipio (\n id_municipio INT AUTO_INCREMENT PRIMARY KEY,\n nombre VARCHAR(100) NOT NULL,\n ciudad VARCHAR(100) NOT NULL,\n UNIQUE (nombre, ciudad)\n);\n\nCREATE TABLE Arroyo (\n id_arroyo INT AUTO_INCREMENT PRIMARY KEY,\n nombre VARCHAR(100) NOT NULL UNIQUE,\n longitud_km DECIMAL(6,2) NOT NULL CHECK (longitud_km > 0)\n);\n\nCREATE TABLE Punto_Muestreo (\n id_punto INT AUTO_INCREMENT PRIMARY KEY,\n nombre_punto VARCHAR(100) NOT NULL,\n ubicacion VARCHAR(200) NOT NULL,\n latitud DECIMAL(9,6) NOT NULL,\n longitud DECIMAL(9,6) NOT NULL,\n id_arroyo INT NOT NULL,\n id_municipio INT NOT NULL,\n CONSTRAINT fk_pm_arroyo FOREIGN KEY (id_arroyo)\n REFERENCES Arroyo(id_arroyo) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_pm_municipio FOREIGN KEY (id_municipio)\n REFERENCES Municipio(id_municipio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Responsable (\n id_responsable INT AUTO_INCREMENT PRIMARY KEY,\n nombre VARCHAR(100) NOT NULL,\n apellido VARCHAR(100) NOT NULL,\n telefono VARCHAR(20) NOT NULL,\n email VARCHAR(100) NOT NULL UNIQUE,\n cargo VARCHAR(80) NOT NULL\n);\n\nCREATE TABLE Laboratorio (\n id_laboratorio INT AUTO_INCREMENT PRIMARY KEY,\n nombre VARCHAR(100) NOT NULL UNIQUE,\n direccion VARCHAR(200) NOT NULL,\n telefono VARCHAR(20) NOT NULL,\n email VARCHAR(100) NOT NULL UNIQUE,\n id_municipio INT NOT NULL,\n CONSTRAINT fk_lab_municipio FOREIGN KEY (id_municipio)\n REFERENCES Municipio(id_municipio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Muestra (\n id_muestra INT AUTO_INCREMENT PRIMARY KEY,\n fecha DATE NOT NULL,\n hora TIME NOT NULL,\n observaciones VARCHAR(250),\n id_punto INT NOT NULL,\n id_responsable INT NOT NULL,\n CONSTRAINT fk_muestra_punto FOREIGN KEY (id_punto)\n REFERENCES Punto_Muestreo(id_punto) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_muestra_responsable FOREIGN KEY (id_responsable)\n REFERENCES Responsable(id_responsable) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nCREATE TABLE Parametro (\n id_parametro INT AUTO_INCREMENT PRIMARY KEY,\n nombre VARCHAR(50) NOT NULL UNIQUE,\n unidad_medida VARCHAR(20) NOT NULL,\n limite_minimo DECIMAL(6,2) NOT NULL,\n limite_maximo DECIMAL(6,2) NOT NULL,\n CONSTRAINT chk_parametro_limites CHECK (limite_minimo <= limite_maximo)\n);\n\nCREATE TABLE Resultado_Muestra (\n id_muestra INT NOT NULL,\n id_parametro INT NOT NULL,\n valor_obtenido DECIMAL(8,2) NOT NULL,\n fecha_analisis DATE NOT NULL,\n id_laboratorio INT NOT NULL,\n PRIMARY KEY (id_muestra, id_parametro),\n CONSTRAINT fk_rm_muestra FOREIGN KEY (id_muestra)\n REFERENCES Muestra(id_muestra) ON DELETE CASCADE ON UPDATE CASCADE,\n CONSTRAINT fk_rm_parametro FOREIGN KEY (id_parametro)\n REFERENCES Parametro(id_parametro) ON DELETE RESTRICT ON UPDATE CASCADE,\n CONSTRAINT fk_rm_laboratorio FOREIGN KEY (id_laboratorio)\n REFERENCES Laboratorio(id_laboratorio) ON DELETE RESTRICT ON UPDATE CASCADE\n);\n\nINSERT INTO Municipio (nombre, ciudad) VALUES\n('Villa Clara', 'Ciudad Aurora'),\n('Villa Verde', 'Ciudad Aurora'),\n('San Pedro', 'Ciudad del Valle'),\n('Los Pinos', 'Ciudad del Valle'),\n('Santa Rosa', 'Ciudad Primavera'),\n('El Molino', 'Ciudad Primavera'),\n('Las Flores', 'Ciudad del Lago'),\n('Monte Azul', 'Ciudad del Lago'),\n('La Ribera', 'Ciudad del Sol'),\n('Buenavista', 'Ciudad del Sol');\n\nINSERT INTO Arroyo (nombre, longitud_km) VALUES\n('Arroyo del Este', 24.00),\n('Arroyo Los Sauces', 18.00),\n('Arroyo Las Piedras', 32.50),\n('Arroyo El Molino', 15.80),\n('Arroyo Santa Rosa', 27.30),\n('Arroyo Los Pinos', 12.60),\n('Arroyo Las Flores', 21.40),\n('Arroyo Monte Azul', 35.20),\n('Arroyo La Ribera', 16.90),\n('Arroyo Cristal', 10.50);\n\nINSERT INTO Punto_Muestreo\n(nombre_punto, ubicacion, latitud, longitud,\n id_arroyo, id_municipio) VALUES\n('Puente Central', 'Junto al puente central',\n -34.600000, -58.450000, 1, 1),\n('Pasarela Sur', 'Debajo de la pasarela peatonal',\n -34.630000, -58.470000, 1, 2),\n('Parque Los Sauces', 'Frente al acceso del parque',\n -34.650000, -58.490000, 2, 2),\n('Puente Las Piedras', 'A 200 metros del puente',\n -34.670000, -58.510000, 3, 3),\n('Camino del Molino', 'Al final del camino rural',\n -34.690000, -58.530000, 4, 6),\n('Reserva Santa Rosa', 'Entrada de la reserva',\n -34.710000, -58.550000, 5, 5),\n('Sendero Los Pinos', 'Junto al sendero principal',\n -34.730000, -58.570000, 6, 4),\n('Pasarela Las Flores', 'Frente a la plaza',\n -34.750000, -58.590000, 7, 7),\n('Mirador Monte Azul', 'Debajo del mirador',\n -34.770000, -58.610000, 8, 8),\n('Costanera La Ribera', 'Acceso a la costanera',\n -34.790000, -58.630000, 9, 9);\n \n INSERT INTO Responsable\n(nombre, apellido, telefono, email, cargo) VALUES\n('Ana', 'Perez', '1100000001',\n 'ana@example.com', 'Tecnica ambiental'),\n('Luis', 'Gomez', '1100000002',\n 'luis@example.com', 'Inspector ambiental'),\n('Carla', 'Lopez', '1100000003',\n 'carla@example.com', 'Tecnica de muestreo'),\n('Diego', 'Martinez', '1100000004',\n 'diego@example.com', 'Inspector ambiental'),\n('Sofia', 'Fernandez', '1100000005',\n 'sofia@example.com', 'Coordinadora de campo'),\n('Martin', 'Rodriguez', '1100000006',\n 'martin@example.com', 'Tecnico ambiental'),\n('Valentina', 'Garcia', '1100000007',\n 'valentina@example.com', 'Tecnica de muestreo'),\n('Pablo', 'Torres', '1100000008',\n 'pablo@example.com', 'Inspector ambiental'),\n('Lucia', 'Ramirez', '1100000009',\n 'lucia@example.com', 'Coordinadora de campo'),\n('Nicolas', 'Diaz', '1100000010',\n 'nicolas@example.com', 'Tecnico ambiental');\n \n INSERT INTO Laboratorio\n(nombre, direccion, telefono, email, id_municipio) VALUES\n('Laboratorio Ambiental Norte', 'Calle Uno 120',\n '1100000101', 'labnorte@example.com', 1),\n('Laboratorio Ambiental Sur', 'Calle Dos 240',\n '1100000102', 'labsur@example.com', 2),\n('Laboratorio del Valle', 'Avenida Central 350',\n '1100000103', 'labvalle@example.com', 3),\n('Laboratorio Los Pinos', 'Calle Bosque 410',\n '1100000104', 'labpinos@example.com', 4),\n('Laboratorio Santa Rosa', 'Avenida Rosa 520',\n '1100000105', 'labrosa@example.com', 5),\n('Laboratorio El Molino', 'Camino Rural 630',\n '1100000106', 'labmolino@example.com', 6),\n('Laboratorio Las Flores', 'Calle Jardin 740',\n '1100000107', 'labflores@example.com', 7),\n('Laboratorio Monte Azul', 'Avenida Monte 850',\n '1100000108', 'labmonte@example.com', 8),\n('Laboratorio La Ribera', 'Calle Costanera 960',\n '1100000109', 'labribera@example.com', 9),\n('Laboratorio Buenavista', 'Avenida Mirador 1070',\n '1100000110', 'labbuenavista@example.com', 10);\n \n INSERT INTO Parametro\n(nombre, unidad_medida, limite_minimo, limite_maximo) VALUES\n('pH', 'Sin unidad', 6.50, 8.50),\n('Temperatura', 'Celsius', 10.00, 30.00),\n('Turbidez', 'NTU', 0.00, 10.00),\n('Oxigeno disuelto', 'mg/L', 5.00, 12.00),\n('Conductividad', 'uS/cm', 100.00, 1500.00),\n('Nitratos', 'mg/L', 0.00, 10.00),\n('Fosfatos', 'mg/L', 0.00, 0.50),\n('Solidos disueltos', 'mg/L', 0.00, 1000.00),\n('Amonio', 'mg/L', 0.00, 0.50),\n('Cloruros', 'mg/L', 0.00, 250.00);\n\nINSERT INTO Muestra\n(fecha, hora, observaciones, id_punto, id_responsable) VALUES\n('2026-06-10', '08:30:00', 'Agua sin residuos visibles', 1, 1),\n('2026-07-15', '09:00:00', 'Agua turbia despues de lluvia', 1, 1),\n('2026-08-02', '10:15:00', 'Residuos en la orilla', 2, 2),\n('2026-09-03', '11:00:00', 'Agua con coloracion oscura', 3, 1),\n('2026-09-20', '08:45:00', 'Caudal bajo', 4, 3),\n('2026-10-05', '09:30:00', 'Espuma en la superficie', 5, 4),\n('2026-10-12', '10:00:00', 'Agua transparente', 6, 5),\n('2026-10-20', '11:15:00', 'Presencia de hojas', 7, 6),\n('2026-11-01', '08:00:00', 'Sin cambios visibles', 8, 7),\n('2026-11-05', '09:45:00', 'Olor intenso', 9, 8),\n('2026-11-10', '10:30:00', 'Sedimentos visibles', 10, 9),\n('2026-11-15', '11:00:00', 'Control del puente central', 1, 2),\n('2026-11-20', '08:15:00', 'Control de pasarela sur', 2, 3),\n('2026-11-25', '09:00:00', 'Muestra despues de limpieza', 3, 4),\n('2026-12-01', '10:15:00', 'Control de caudal bajo', 4, 5),\n('2026-12-02', '11:30:00', 'Persistencia de espuma', 5, 6),\n('2026-12-03', '08:30:00', 'Control de reserva', 6, 7),\n('2026-12-04', '09:15:00', 'Agua con restos vegetales', 7, 8),\n('2026-12-05', '10:00:00', 'Control de pasarela', 8, 9),\n('2026-12-06', '11:45:00', 'Control de olor y color', 9, 1);\n\nINSERT INTO Resultado_Muestra\n(id_muestra, id_parametro, valor_obtenido,\n fecha_analisis, id_laboratorio) VALUES\n(1, 1, 7.20, '2026-06-11', 1),\n(1, 3, 4.80, '2026-06-11', 2),\n(2, 1, 6.20, '2026-07-16', 1),\n(2, 3, 12.80, '2026-07-16', 2),\n(3, 2, 21.00, '2026-08-03', 2),\n(3, 4, 4.20, '2026-08-03', 3),\n(4, 2, 32.40, '2026-09-04', 2),\n(4, 4, 7.50, '2026-09-04', 3),\n(5, 5, 850.00, '2026-09-21', 3),\n(5, 6, 12.50, '2026-09-21', 4),\n(6, 5, 1700.00, '2026-10-06', 4),\n(6, 6, 5.30, '2026-10-06', 5),\n(7, 7, 0.20, '2026-10-13', 5),\n(7, 8, 650.00, '2026-10-13', 6),\n(8, 7, 0.80, '2026-10-21', 6),\n(8, 8, 1250.00, '2026-10-21', 7),\n(9, 9, 0.15, '2026-11-02', 7),\n(9, 10, 180.00, '2026-11-02', 8),\n(10, 9, 0.90, '2026-11-06', 8),\n(10, 10, 310.00, '2026-11-06', 9),\n(11, 1, 8.50, '2026-11-11', 9),\n(11, 3, 10.00, '2026-11-11', 1),\n(12, 1, 7.60, '2026-11-16', 1),\n(12, 3, 6.20, '2026-11-16', 2),\n(13, 2, 30.00, '2026-11-21', 2),\n(13, 4, 5.00, '2026-11-21', 3),\n(14, 2, 23.50, '2026-11-26', 3),\n(14, 4, 8.20, '2026-11-26', 4),\n(15, 5, 1500.00, '2026-12-02', 4),\n(15, 6, 10.00, '2026-12-02', 5),\n(16, 5, 1100.00, '2026-12-03', 5),\n(16, 6, 7.80, '2026-12-03', 6),\n(17, 7, 0.50, '2026-12-04', 6),\n(17, 8, 1000.00, '2026-12-04', 7),\n(18, 7, 0.30, '2026-12-05', 7),\n(18, 8, 720.00, '2026-12-05', 8),\n(19, 9, 0.50, '2026-12-06', 8),\n(19, 10, 250.00, '2026-12-06', 9),\n(20, 9, 0.25, '2026-12-07', 9),\n(20, 10, 190.00, '2026-12-07', 1);\n\n-- 1. INSERT (Ingresar un registro de prueba)\nINSERT INTO Arroyo (nombre, longitud_km) VALUES ('Arroyo Temporal Prueba', 5.50);\n\n-- 2. SELECT (Consultar el registro ingresado)\nSELECT * FROM Arroyo WHERE nombre = 'Arroyo Temporal Prueba';\n\n-- 3. UPDATE (Modificar el registro)\nUPDATE Arroyo SET longitud_km = 6.25 WHERE nombre = 'Arroyo Temporal Prueba';\n\n-- 4. DELETE (Eliminar el registro de prueba para dejar la base limpia)\nDELETE FROM Arroyo WHERE nombre = 'Arroyo Temporal Prueba';\n\nSELECT\n    m.id_muestra,\n    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,\n    a.nombre AS arroyo,\n    p.nombre AS parametro,\n    CONCAT(rm.valor_obtenido, ' ', p.unidad_medida) AS valor_unidad,\n    CONCAT(p.limite_minimo, ' – ', p.limite_maximo) AS intervalo,\n    l.nombre AS laboratorio,\n    CASE\n        WHEN rm.valor_obtenido < p.limite_minimo THEN 'Bajo'\n        ELSE 'Alto'\n    END AS estado\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nWHERE rm.valor_obtenido < p.limite_minimo\n   OR rm.valor_obtenido > p.limite_maximo\nORDER BY m.id_muestra, p.id_parametro\nLIMIT 6 OFFSET 0;\n\nSELECT\n    pm.id_punto,\n    pm.nombre_punto,\n    pm.ubicacion,\n    CONCAT('Lat. ', pm.latitud, ' / Long. ', pm.longitud) AS coordenadas,\n    a.nombre AS arroyo,\n    mu.nombre AS municipio,\n    mu.ciudad\nFROM Punto_Muestreo pm\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nORDER BY pm.id_punto\nLIMIT 6 OFFSET 0;\n\nSELECT\n    a.nombre AS arroyo,\n    p.nombre AS parametro,\n    p.unidad_medida,\n    COUNT(*) AS total_analisis,\n    ROUND(AVG(rm.valor_obtenido), 2) AS promedio_valor,\n    MIN(rm.valor_obtenido) AS valor_minimo,\n    MAX(rm.valor_obtenido) AS valor_maximo\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nGROUP BY\n    a.id_arroyo,\n    a.nombre,\n    p.id_parametro,\n    p.nombre,\n    p.unidad_medida\nORDER BY a.id_arroyo, p.id_parametro\nLIMIT 6 OFFSET 0;\n\nSELECT\n    m.id_muestra,\n    m.fecha AS fecha_toma,\n    CONCAT(pm.nombre_punto, ' / ', mu.nombre) AS punto_municipio,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    p.nombre AS parametro,\n    l.nombre AS laboratorio,\n    ml.nombre AS municipio_laboratorio\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio ml ON l.id_municipio = ml.id_municipio\nORDER BY m.id_muestra, rm.id_parametro\nLIMIT 6 OFFSET 0;\n\nSELECT\n    m.id_muestra,\n    p.nombre AS parametro,\n    a.nombre AS arroyo,\n    m.hora AS hora_toma,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    l.nombre AS laboratorio,\n    ml.nombre AS municipio_laboratorio,\n    rm.fecha_analisis,\n    rm.valor_obtenido,\n    m.observaciones\nFROM Resultado_Muestra rm\nJOIN Muestra m ON rm.id_muestra = m.id_muestra\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio ml ON l.id_municipio = ml.id_municipio\nWHERE rm.id_muestra = 1\n  AND rm.id_parametro = 1;\n\nSELECT\n    m.id_muestra,\n    m.fecha AS fecha_toma,\n    m.hora,\n    pm.nombre_punto,\n    mu.nombre AS municipio,\n    a.nombre AS arroyo,\n    CONCAT(r.nombre, ' ', r.apellido) AS responsable,\n    m.observaciones\nFROM Muestra m\nJOIN Punto_Muestreo pm ON m.id_punto = pm.id_punto\nJOIN Municipio mu ON pm.id_municipio = mu.id_municipio\nJOIN Arroyo a ON pm.id_arroyo = a.id_arroyo\nJOIN Responsable r ON m.id_responsable = r.id_responsable\nWHERE m.id_muestra = 2;\n\nSELECT\n    p.nombre AS parametro,\n    rm.valor_obtenido,\n    p.unidad_medida,\n    p.limite_minimo,\n    p.limite_maximo,\n    CASE\n        WHEN rm.valor_obtenido < p.limite_minimo\n          OR rm.valor_obtenido > p.limite_maximo\n        THEN 'Fuera de rango'\n        ELSE 'Dentro de rango'\n    END AS estado_parametro\nFROM Resultado_Muestra rm\nJOIN Parametro p ON rm.id_parametro = p.id_parametro\nWHERE rm.id_muestra = 2\nORDER BY p.nombre;\n\n-- Consulta extra A: Cantidad de muestras recolectadas por municipio\nSELECT\n    mu.nombre AS municipio,\n    mu.ciudad,\n    COUNT(m.id_muestra) AS total_muestras\nFROM Municipio mu\nLEFT JOIN Punto_Muestreo pm ON mu.id_municipio = pm.id_municipio\nLEFT JOIN Muestra m ON pm.id_punto = m.id_punto\nGROUP BY mu.id_municipio, mu.nombre, mu.ciudad\nORDER BY total_muestras DESC, mu.nombre;\n\n-- Consulta extra B: Cantidad de análisis realizados por laboratorio\nSELECT\n    l.nombre AS laboratorio,\n    mu.nombre AS municipio_laboratorio,\n    COUNT(*) AS total_analisis\nFROM Resultado_Muestra rm\nJOIN Laboratorio l ON rm.id_laboratorio = l.id_laboratorio\nJOIN Municipio mu ON l.id_municipio = mu.id_municipio\nGROUP BY l.id_laboratorio, l.nombre, mu.nombre\nORDER BY total_analisis DESC, l.nombre;";
