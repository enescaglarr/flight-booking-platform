const cityAirports = {
    // USA
    "New York": [
        { "code": "JFK", "name": "John F. Kennedy International Airport", "latitude": 40.6413, "longitude": -73.7781 },
        { "code": "LGA", "name": "LaGuardia Airport", "latitude": 40.7769, "longitude": -73.8740 }
    ],
    "Los Angeles": [
        { "code": "LAX", "name": "Los Angeles International Airport", "latitude": 33.9416, "longitude": -118.4085 },
        { "code": "BUR", "name": "Hollywood Burbank Airport", "latitude": 34.2006, "longitude": -118.3585 }
    ],
    "Chicago": [
        { "code": "ORD", "name": "O'Hare International Airport", "latitude": 41.9742, "longitude": -87.9073 },
        { "code": "MDW", "name": "Midway International Airport", "latitude": 41.7868, "longitude": -87.7522 }
    ],
    "Houston": [
        { "code": "IAH", "name": "George Bush Intercontinental Airport", "latitude": 29.9902, "longitude": -95.3380 },
        { "code": "HOU", "name": "William P. Hobby Airport", "latitude": 29.6454, "longitude": -95.2789 }
    ],
    "Miami": [
        { "code": "MIA", "name": "Miami International Airport", "latitude": 25.7959, "longitude": -80.2870 },
        { "code": "FLL", "name": "Fort Lauderdale-Hollywood International Airport", "latitude": 26.0722, "longitude": -80.1528 }
    ],
    "San Francisco": [
        { "code": "SFO", "name": "San Francisco International Airport", "latitude": 37.6213, "longitude": -122.3790 },
        { "code": "OAK", "name": "Oakland International Airport", "latitude": 37.7214, "longitude": -122.2208 }
    ],
    "Las Vegas": [
        { "code": "LAS", "name": "McCarran International Airport", "latitude": 36.0851, "longitude": -115.1523 },
        { "code": "VGT", "name": "North Las Vegas Airport", "latitude": 36.2111, "longitude": -115.1944 }
    ],
    "Seattle": [
        { "code": "SEA", "name": "Seattle-Tacoma International Airport", "latitude": 47.4502, "longitude": -122.3088 },
        { "code": "BFI", "name": "Boeing Field", "latitude": 47.5294, "longitude": -122.3020 }
    ],
    "Boston": [
        { "code": "BOS", "name": "Logan International Airport", "latitude": 42.3656, "longitude": -71.0096 },
        { "code": "OWD", "name": "Norwood Memorial Airport", "latitude": 42.1917, "longitude": -71.1726 }
    ],
    "Atlanta": [
        { "code": "ATL", "name": "Hartsfield-Jackson Atlanta International Airport", "latitude": 33.6407, "longitude": -84.4277 },
        { "code": "FTY", "name": "Fulton County Airport", "latitude": 33.7790, "longitude": -84.5215 }
    ],    
    // Canada
    "Toronto": [
        { "code": "YYZ", "name": "Toronto Pearson International Airport", "latitude": 43.6777, "longitude": -79.6248 },
        { "code": "YTZ", "name": "Billy Bishop Toronto City Airport", "latitude": 43.6275, "longitude": -79.3962 }
    ],
    "Vancouver": [
        { "code": "YVR", "name": "Vancouver International Airport", "latitude": 49.1967, "longitude": -123.1815 }
    ],
    "Montreal": [
        { "code": "YUL", "name": "Montréal-Pierre Elliott Trudeau International Airport", "latitude": 45.4577, "longitude": -73.7497 },
        { "code": "YHU", "name": "Montréal/Saint-Hubert Airport", "latitude": 45.5183, "longitude": -73.4169 }
    ],
    "Calgary": [
        { "code": "YYC", "name": "Calgary International Airport", "latitude": 51.1212, "longitude": -114.0134 }
    ],
    "Ottawa": [
        { "code": "YOW", "name": "Ottawa Macdonald-Cartier International Airport", "latitude": 45.3226, "longitude": -75.6717 }
    ],
    "Edmonton": [
        { "code": "YEG", "name": "Edmonton International Airport", "latitude": 53.3097, "longitude": -113.5806 }
    ],
    "Quebec City": [
        { "code": "YQB", "name": "Québec City Jean Lesage International Airport", "latitude": 46.7911, "longitude": -71.3933 }
    ],
    "Winnipeg": [
        { "code": "YWG", "name": "Winnipeg James Armstrong Richardson International Airport", "latitude": 49.9094, "longitude": -97.2399 }
    ],
    "Halifax": [
        { "code": "YHZ", "name": "Halifax Stanfield International Airport", "latitude": 44.8831, "longitude": -63.5147 }
    ],
    "Victoria": [
        { "code": "YYJ", "name": "Victoria International Airport", "latitude": 48.6469, "longitude": -123.4250 }
    ],    
    // UK
    "London": [
        { "code": "LHR", "name": "Heathrow Airport", "latitude": 51.4700, "longitude": -0.4543 },
        { "code": "LGW", "name": "Gatwick Airport", "latitude": 51.1537, "longitude": -0.1821 }
    ],
    "Manchester": [
        { "code": "MAN", "name": "Manchester Airport", "latitude": 53.3651, "longitude": -2.2722 }
    ],
    "Birmingham": [
        { "code": "BHX", "name": "Birmingham Airport", "latitude": 52.4539, "longitude": -1.7480 }
    ],
    "Glasgow": [
        { "code": "GLA", "name": "Glasgow Airport", "latitude": 55.8642, "longitude": -4.4333 }
    ],
    "Liverpool": [
        { "code": "LPL", "name": "Liverpool John Lennon Airport", "latitude": 53.3339, "longitude": -2.8497 }
    ],
    "Edinburgh": [
        { "code": "EDI", "name": "Edinburgh Airport", "latitude": 55.9500, "longitude": -3.3725 }
    ],
    "Bristol": [
        { "code": "BRS", "name": "Bristol Airport", "latitude": 51.3827, "longitude": -2.7191 }
    ],
    "Leeds": [
        { "code": "LBA", "name": "Leeds Bradford Airport", "latitude": 53.8661, "longitude": -1.6603 }
    ],
    "Sheffield": [
        { "code": "DSA", "name": "Doncaster Sheffield Airport", "latitude": 53.4810, "longitude": -1.0110 }
    ],
    "Newcastle upon Tyne": [
        { "code": "NCL", "name": "Newcastle International Airport", "latitude": 55.0375, "longitude": -1.6917 }
    ],    
    // Germany
    "Berlin": [
        { "code": "TXL", "name": "Berlin Tegel Airport", "latitude": 52.5539, "longitude": 13.2877 },
        { "code": "SXF", "name": "Berlin Schönefeld Airport", "latitude": 52.3728, "longitude": 13.5225 }
    ],
    "Munich": [
        { "code": "MUC", "name": "Munich Airport", "latitude": 48.3537, "longitude": 11.7861 }
    ],
    "Hamburg": [
        { "code": "HAM", "name": "Hamburg Airport", "latitude": 53.6304, "longitude": 9.9882 }
    ],
    "Frankfurt": [
        { "code": "FRA", "name": "Frankfurt Airport", "latitude": 50.0379, "longitude": 8.5622 }
    ],
    "Cologne": [
        { "code": "CGN", "name": "Cologne Bonn Airport", "latitude": 50.8659, "longitude": 7.1427 }
    ],
    "Stuttgart": [
        { "code": "STR", "name": "Stuttgart Airport", "latitude": 48.6899, "longitude": 9.2213 }
    ],
    "Düsseldorf": [
        { "code": "DUS", "name": "Düsseldorf Airport", "latitude": 51.2807, "longitude": 6.7662 }
    ],
    "Dortmund": [
        { "code": "DTM", "name": "Dortmund Airport", "latitude": 51.5183, "longitude": 7.6123 }
    ],
    "Bremen": [
        { "code": "BRE", "name": "Bremen Airport", "latitude": 53.0496, "longitude": 8.7867 }
    ],    
    // France
    "Paris": [
        { "code": "CDG", "name": "Charles de Gaulle Airport", "latitude": 49.0034, "longitude": 2.5674 },
        { "code": "ORY", "name": "Orly Airport", "latitude": 48.7262, "longitude": 2.3659 }
    ],
    "Marseille": [
        { "code": "MRS", "name": "Marseille Provence Airport", "latitude": 43.4393, "longitude": 5.2215 }
    ],
    "Lyon": [
        { "code": "LYS", "name": "Lyon–Saint-Exupéry Airport", "latitude": 45.7238, "longitude": 5.0810 }
    ],
    "Toulouse": [
        { "code": "TLS", "name": "Toulouse–Blagnac Airport", "latitude": 43.6291, "longitude": 1.3635 }
    ],
    "Nice": [
        { "code": "NCE", "name": "Nice Côte d'Azur Airport", "latitude": 43.6599, "longitude": 7.2142 }
    ],
    "Nantes": [
        { "code": "NTE", "name": "Nantes Atlantique Airport", "latitude": 47.1576, "longitude": -1.6072 }
    ],
    "Strasbourg": [
        { "code": "SXB", "name": "Strasbourg Airport", "latitude": 48.5486, "longitude": 7.6277 }
    ],
    "Montpellier": [
        { "code": "MPL", "name": "Montpellier–Méditerranée Airport", "latitude": 43.5804, "longitude": 3.9579 }
    ],
    "Bordeaux": [
        { "code": "BOD", "name": "Bordeaux–Mérignac Airport", "latitude": 44.8283, "longitude": -0.7158 }
    ],
    "Lille": [
        { "code": "LIL", "name": "Lille Airport", "latitude": 50.5705, "longitude": 3.1079 }
    ],    
    // Australia
    "Sydney": [
        { "code": "SYD", "name": "Sydney Kingsford Smith Airport", "latitude": -33.9461, "longitude": 151.1772 }
    ],
    "Melbourne": [
        { "code": "MEL", "name": "Melbourne Airport", "latitude": -37.6690, "longitude": 144.8410 }
    ],
    "Brisbane": [
        { "code": "BNE", "name": "Brisbane Airport", "latitude": -27.3842, "longitude": 153.1175 }
    ],
    "Perth": [
        { "code": "PER", "name": "Perth Airport", "latitude": -31.9335, "longitude": 115.9672 }
    ],
    "Adelaide": [
        { "code": "ADL", "name": "Adelaide Airport", "latitude": -34.9440, "longitude": 138.5305 }
    ],
    "Gold Coast": [
        { "code": "OOL", "name": "Gold Coast Airport", "latitude": -28.1667, "longitude": 153.5067 }
    ],
    "Canberra": [
        { "code": "CBR", "name": "Canberra Airport", "latitude": -35.3069, "longitude": 149.1950 }
    ],
    "Newcastle": [
        { "code": "NTL", "name": "Newcastle Airport", "latitude": -32.7942, "longitude": 151.8337 }
    ],
    "Hobart": [
        { "code": "HBA", "name": "Hobart International Airport", "latitude": -42.8361, "longitude": 147.5097 }
    ],    
    // Spain
    "Madrid": [
        { "code": "MAD", "name": "Adolfo Suárez Madrid–Barajas Airport", "latitude": 40.4940, "longitude": -3.5675 }
    ],
    "Barcelona": [
        { "code": "BCN", "name": "Barcelona–El Prat Airport", "latitude": 41.2974, "longitude": 2.0785 }
    ],
    "Valencia": [
        { "code": "VLC", "name": "Valencia Airport", "latitude": 39.4893, "longitude": -0.4816 }
    ],
    "Seville": [
        { "code": "SVQ", "name": "Seville Airport", "latitude": 37.4180, "longitude": -5.8931 }
    ],
    "Zaragoza": [
        { "code": "ZAZ", "name": "Zaragoza Airport", "latitude": 41.6662, "longitude": -1.0413 }
    ],
    "Málaga": [
        { "code": "AGP", "name": "Málaga Airport", "latitude": 36.6749, "longitude": -4.4991 }
    ],
    "Murcia": [
        { "code": "RMU", "name": "Murcia–San Javier Airport", "latitude": 37.7749, "longitude": -0.8121 }
    ],
    "Palma": [
        { "code": "PMI", "name": "Palma de Mallorca Airport", "latitude": 39.5525, "longitude": 2.7388 }
    ],
    "Las Palmas": [
        { "code": "LPA", "name": "Gran Canaria Airport", "latitude": 27.9355, "longitude": -15.3866 }
    ],
    "Bilbao": [
        { "code": "BIO", "name": "Bilbao Airport", "latitude": 43.3011, "longitude": -2.9108 }
    ],    
    // Italy
    "Rome": [
        { "code": "FCO", "name": "Leonardo da Vinci–Fiumicino Airport", "latitude": 41.8003, "longitude": 12.2389 },
        { "code": "CIA", "name": "Ciampino–G. B. Pastine International Airport", "latitude": 41.7994, "longitude": 12.5949 }
    ],
    "Milan": [
        { "code": "MXP", "name": "Milan Malpensa Airport", "latitude": 45.6306, "longitude": 8.7255 },
        { "code": "LIN", "name": "Milan Linate Airport", "latitude": 45.4451, "longitude": 9.2767 }
    ],
    "Naples": [
        { "code": "NAP", "name": "Naples International Airport", "latitude": 40.8869, "longitude": 14.2908 }
    ],
    "Turin": [
        { "code": "TRN", "name": "Turin Airport", "latitude": 45.2010, "longitude": 7.6496 }
    ],
    "Palermo": [
        { "code": "PMO", "name": "Falcone–Borsellino Airport", "latitude": 38.1760, "longitude": 13.0908 }
    ],
    "Genoa": [
        { "code": "GOA", "name": "Genoa Cristoforo Colombo Airport", "latitude": 44.4133, "longitude": 8.8502 }
    ],
    "Bologna": [
        { "code": "BLQ", "name": "Bologna Guglielmo Marconi Airport", "latitude": 44.5350, "longitude": 11.2887 }
    ],
    "Florence": [
        { "code": "FLR", "name": "Florence Airport", "latitude": 43.8100, "longitude": 11.2055 }
    ],
    "Bari": [
        { "code": "BRI", "name": "Bari Karol Wojtyła Airport", "latitude": 41.1381, "longitude": 16.7644 }
    ],
    "Catania": [
        { "code": "CTA", "name": "Catania–Fontanarossa Airport", "latitude": 37.4666, "longitude": 15.0661 }
    ],    
    // China
    "Shanghai": [
        { "code": "PVG", "name": "Shanghai Pudong International Airport", "latitude": 31.1443, "longitude": 121.8083 },
        { "code": "SHA", "name": "Shanghai Hongqiao International Airport", "latitude": 31.1974, "longitude": 121.3359 }
    ],
    "Beijing": [
        { "code": "PEK", "name": "Beijing Capital International Airport", "latitude": 40.0802, "longitude": 116.5849 }
    ],
    "Guangzhou": [
        { "code": "CAN", "name": "Guangzhou Baiyun International Airport", "latitude": 23.3925, "longitude": 113.2988 }
    ],
    "Shenzhen": [
        { "code": "SZX", "name": "Shenzhen Bao'an International Airport", "latitude": 22.6397, "longitude": 113.8100 }
    ],
    "Wuhan": [
        { "code": "WUH", "name": "Wuhan Tianhe International Airport", "latitude": 30.7838, "longitude": 114.2081 }
    ],
    "Tianjin": [
        { "code": "TSN", "name": "Tianjin Binhai International Airport", "latitude": 39.1244, "longitude": 117.3467 }
    ],
    "Chongqing": [
        { "code": "CKG", "name": "Chongqing Jiangbei International Airport", "latitude": 29.7192, "longitude": 106.6417 }
    ],
    "Chengdu": [
        { "code": "CTU", "name": "Chengdu Shuangliu International Airport", "latitude": 30.5785, "longitude": 103.9463 }
    ],
    "Nanjing": [
        { "code": "NKG", "name": "Nanjing Lukou International Airport", "latitude": 31.7420, "longitude": 118.8614 }
    ],
    "Xi'an": [
        { "code": "XIY", "name": "Xi'an Xianyang International Airport", "latitude": 34.4416, "longitude": 108.7516 }
    ],    
    // Japan
    "Tokyo": [
        { "code": "HND", "name": "Haneda Airport", "latitude": 35.5494, "longitude": 139.7798 },
        { "code": "NRT", "name": "Narita International Airport", "latitude": 35.7647, "longitude": 140.3863 }
    ],
    "Osaka": [
        { "code": "KIX", "name": "Kansai International Airport", "latitude": 34.4347, "longitude": 135.2441 },
        { "code": "ITM", "name": "Osaka International Airport", "latitude": 34.7858, "longitude": 135.4380 }
    ],
    "Nagoya": [
        { "code": "NGO", "name": "Chubu Centrair International Airport", "latitude": 34.8584, "longitude": 136.8053 }
    ],
    "Sapporo": [
        { "code": "CTS", "name": "New Chitose Airport", "latitude": 42.7752, "longitude": 141.6925 }
    ],
    "Fukuoka": [
        { "code": "FUK", "name": "Fukuoka Airport", "latitude": 33.5860, "longitude": 130.4506 }
    ],
    "Kobe": [
        { "code": "UKB", "name": "Kobe Airport", "latitude": 34.6328, "longitude": 135.2239 }
    ],
    "Kyoto": [
        { "code": "UKY", "name": "Kyoto Tamba Airport", "latitude": 35.0136, "longitude": 135.7364 }
    ],
    "Hiroshima": [
        { "code": "HIJ", "name": "Hiroshima Airport", "latitude": 34.4361, "longitude": 132.9190 }
    ],
    "Sendai": [
        { "code": "SDJ", "name": "Sendai Airport", "latitude": 38.1397, "longitude": 140.9190 }
    ],    
    // Mexico
    "Mexico City": [
        { "code": "MEX", "name": "Mexico City International Airport", "latitude": 19.4362, "longitude": -99.0725 }
    ],
    "Guadalajara": [
        { "code": "GDL", "name": "Guadalajara International Airport", "latitude": 20.5219, "longitude": -103.3108 }
    ],
    "Monterrey": [
        { "code": "MTY", "name": "Monterrey International Airport", "latitude": 25.7783, "longitude": -100.1069 }
    ],
    "Puebla": [
        { "code": "PBC", "name": "Puebla International Airport", "latitude": 19.1428, "longitude": -98.3723 }
    ],
    "Tijuana": [
        { "code": "TIJ", "name": "Tijuana International Airport", "latitude": 32.5411, "longitude": -116.9701 }
    ],
    "León": [
        { "code": "BJX", "name": "Del Bajío International Airport", "latitude": 20.9935, "longitude": -101.4809 }
    ],
    "Juárez": [
        { "code": "CJS", "name": "Abraham González International Airport", "latitude": 31.6361, "longitude": -106.4270 }
    ],
    "Mérida": [
        { "code": "MID", "name": "Manuel Crescencio Rejón International Airport", "latitude": 20.9349, "longitude": -89.6571 }
    ],
    "Acapulco": [
        { "code": "ACA", "name": "General Juan N. Álvarez International Airport", "latitude": 16.7619, "longitude": -99.7530 }
    ],    
    // Brazil
    "São Paulo": [
        { "code": "GRU", "name": "São Paulo/Guarulhos–Governador André Franco Montoro International Airport", "latitude": -23.4356, "longitude": -46.4731 },
        { "code": "CGH", "name": "São Paulo/Congonhas Airport", "latitude": -23.6265, "longitude": -46.6554 }
    ],
    "Rio de Janeiro": [
        { "code": "GIG", "name": "Rio de Janeiro/Galeão–Antonio Carlos Jobim International Airport", "latitude": -22.8167, "longitude": -43.2506 },
        { "code": "SDU", "name": "Rio de Janeiro/Santos Dumont Airport", "latitude": -22.9111, "longitude": -43.1664 }
    ],
    "Salvador": [
        { "code": "SSA", "name": "Salvador-Deputado Luís Eduardo Magalhães International Airport", "latitude": -12.9086, "longitude": -38.3220 }
    ],
    "Brasília": [
        { "code": "BSB", "name": "Brasília International Airport", "latitude": -15.8686, "longitude": -47.9186 }
    ],
    "Fortaleza": [
        { "code": "FOR", "name": "Pinto Martins – Fortaleza International Airport", "latitude": -3.7761, "longitude": -38.5321 }
    ],
    "Belo Horizonte": [
        { "code": "CNF", "name": "Tancredo Neves International Airport", "latitude": -19.6326, "longitude": -43.9686 },
        { "code": "PLU", "name": "Belo Horizonte/Pampulha – Carlos Drummond de Andrade Airport", "latitude": -19.8507, "longitude": -43.9492 }
    ],
    "Manaus": [
        { "code": "MAO", "name": "Manaus/Eduardo Gomes International Airport", "latitude": -3.0308, "longitude": -60.0497 }
    ],
    "Curitiba": [
        { "code": "CWB", "name": "Afonso Pena International Airport", "latitude": -25.5317, "longitude": -49.1739 }
    ],
    "Recife": [
        { "code": "REC", "name": "Recife/Guararapes–Gilberto Freyre International Airport", "latitude": -8.1275, "longitude": -34.9228 }
    ],
    "Porto Alegre": [
        { "code": "POA", "name": "Salgado Filho International Airport", "latitude": -29.9935, "longitude": -51.1711 }
    ],    
    // Russia
    "Moscow": [
        { "code": "SVO", "name": "Sheremetyevo International Airport", "latitude": 55.9726, "longitude": 37.4144 },
        { "code": "DME", "name": "Domodedovo International Airport", "latitude": 55.4159, "longitude": 37.8969 },
        { "code": "VKO", "name": "Vnukovo International Airport", "latitude": 55.5915, "longitude": 37.2613 }
    ],
    "Saint Petersburg": [
        { "code": "LED", "name": "Pulkovo Airport", "latitude": 59.8003, "longitude": 30.2625 }
    ],
    "Novosibirsk": [
        { "code": "OVB", "name": "Tolmachevo Airport", "latitude": 55.0094, "longitude": 82.6677 }
    ],
    "Yekaterinburg": [
        { "code": "SVX", "name": "Koltsovo International Airport", "latitude": 56.7431, "longitude": 60.8027 }
    ],
    "Nizhny Novgorod": [
        { "code": "GOJ", "name": "Strigino Airport", "latitude": 56.2260, "longitude": 43.7892 }
    ],
    "Kazan": [
        { "code": "KZN", "name": "Kazan International Airport", "latitude": 55.6062, "longitude": 49.2797 }
    ],
    "Chelyabinsk": [
        { "code": "CEK", "name": "Chelyabinsk Airport", "latitude": 55.3058, "longitude": 61.5058 }
    ],
    "Omsk": [
        { "code": "OMS", "name": "Omsk Tsentralny Airport", "latitude": 54.9669, "longitude": 73.3103 }
    ],
    "Samara": [
        { "code": "KUF", "name": "Kurumoch International Airport", "latitude": 53.5044, "longitude": 50.1643 }
    ],
    "Rostov-on-Don": [
        { "code": "ROV", "name": "Platov International Airport", "latitude": 47.2550, "longitude": 39.8183 }
    ],    
    // India
    "Mumbai": [
        { "code": "BOM", "name": "Chhatrapati Shivaji Maharaj International Airport", "latitude": 19.0896, "longitude": 72.8656 }
    ],
    "Delhi": [
        { "code": "DEL", "name": "Indira Gandhi International Airport", "latitude": 28.5562, "longitude": 77.1000 }
    ],
    "Bangalore": [
        { "code": "BLR", "name": "Kempegowda International Airport", "latitude": 13.1986, "longitude": 77.7066 }
    ],
    "Hyderabad": [
        { "code": "HYD", "name": "Rajiv Gandhi International Airport", "latitude": 17.2406, "longitude": 78.4294 }
    ],
    "Chennai": [
        { "code": "MAA", "name": "Chennai International Airport", "latitude": 12.9940, "longitude": 80.1717 }
    ],
    "Kolkata": [
        { "code": "CCU", "name": "Netaji Subhas Chandra Bose International Airport", "latitude": 22.6547, "longitude": 88.4466 }
    ],
    "Ahmedabad": [
        { "code": "AMD", "name": "Sardar Vallabhbhai Patel International Airport", "latitude": 23.0777, "longitude": 72.6348 }
    ],
    "Pune": [
        { "code": "PNQ", "name": "Pune Airport", "latitude": 18.5822, "longitude": 73.9197 }
    ],
    "Surat": [
        { "code": "STV", "name": "Surat Airport", "latitude": 21.1133, "longitude": 72.7422 }
    ],
    "Jaipur": [
        { "code": "JAI", "name": "Jaipur International Airport", "latitude": 26.8240, "longitude": 75.8011 }
    ],    
    // South Africa
    "Johannesburg": [
        { "code": "JNB", "name": "O.R. Tambo International Airport", "latitude": -26.1367, "longitude": 28.2411 },
        { "code": "HLA", "name": "Lanseria International Airport", "latitude": -25.9385, "longitude": 27.9261 }
    ],
    "Cape Town": [
        { "code": "CPT", "name": "Cape Town International Airport", "latitude": -33.9715, "longitude": 18.6021 }
    ],
    "Durban": [
        { "code": "DUR", "name": "King Shaka International Airport", "latitude": -29.6145, "longitude": 31.1197 }
    ],
    "Port Elizabeth": [
        { "code": "PLZ", "name": "Port Elizabeth Airport", "latitude": -33.9849, "longitude": 25.6172 }
    ],
    "Bloemfontein": [
        { "code": "BFN", "name": "Bram Fischer International Airport", "latitude": -29.0927, "longitude": 26.3013 }
    ],
    "East London": [
        { "code": "ELS", "name": "East London Airport", "latitude": -33.0363, "longitude": 27.8253 }
    ],
    "Nelspruit": [
        { "code": "MQP", "name": "Kruger Mpumalanga International Airport", "latitude": -25.3832, "longitude": 31.1055 }
    ],
    "Kimberley": [
        { "code": "KIM", "name": "Kimberley Airport", "latitude": -28.8029, "longitude": 24.7652 }
    ],    
    // Argentina
    "Buenos Aires": [
        { "code": "EZE", "name": "Ministro Pistarini International Airport", "latitude": -34.8129, "longitude": -58.5395 },
        { "code": "AEP", "name": "Jorge Newbery Airfield", "latitude": -34.5598, "longitude": -58.4158 }
    ],
    "Córdoba": [
        { "code": "COR", "name": "Ingeniero Aeronáutico Ambrosio L.V. Taravella International Airport", "latitude": -31.3144, "longitude": -64.2036 }
    ],
    "Rosario": [
        { "code": "ROS", "name": "Islas Malvinas International Airport", "latitude": -32.9056, "longitude": -60.7844 }
    ],
    "Mendoza": [
        { "code": "MDZ", "name": "Governor Francisco Gabrielli International Airport", "latitude": -32.8312, "longitude": -68.7926 }
    ],
    "San Miguel de Tucumán": [
        { "code": "TUC", "name": "Teniente General Benjamín Matienzo International Airport", "latitude": -26.8415, "longitude": -65.1059 }
    ],
    "La Plata": [
        { "code": "LPG", "name": "La Plata Airport", "latitude": -34.9728, "longitude": -57.8944 }
    ],
    "Mar del Plata": [
        { "code": "MDQ", "name": "Astor Piazzolla International Airport", "latitude": -37.9342, "longitude": -57.5736 }
    ],
    "Salta": [
        { "code": "SLA", "name": "Martín Miguel de Güemes International Airport", "latitude": -24.8558, "longitude": -65.4869 }
    ],
    "Santa Fe": [
        { "code": "SFN", "name": "Sauce Viejo Airport", "latitude": -31.7159, "longitude": -60.8119 }
    ],
    "San Juan": [
        { "code": "UAQ", "name": "Domingo Faustino Sarmiento Airport", "latitude": -31.5707, "longitude": -68.4187 }
    ],    
    // South Korea
    "Seoul": [
        { "code": "ICN", "name": "Incheon International Airport", "latitude": 37.4692, "longitude": 126.4505 },
        { "code": "GMP", "name": "Gimpo International Airport", "latitude": 37.5583, "longitude": 126.7917 }
    ],
    "Busan": [
        { "code": "PUS", "name": "Gimhae International Airport", "latitude": 35.1794, "longitude": 128.9381 }
    ],
    "Incheon": [
        { "code": "ICN", "name": "Incheon International Airport", "latitude": 37.4692, "longitude": 126.4505 }
    ],
    "Daegu": [
        { "code": "TAE", "name": "Daegu International Airport", "latitude": 35.8967, "longitude": 128.6558 }
    ],
    "Daejeon": [
        { "code": "CJJ", "name": "Cheongju International Airport", "latitude": 36.7167, "longitude": 127.5 }
    ],
    "Gwangju": [
        { "code": "KWJ", "name": "Gwangju Airport", "latitude": 35.1264, "longitude": 126.8089 }
    ],
    "Suwon": [
        { "code": "RKSO", "name": "Suwon Air Base", "latitude": 37.2408, "longitude": 127.0072 }
    ],
    "Ulsan": [
        { "code": "USN", "name": "Ulsan Airport", "latitude": 35.5933, "longitude": 129.3522 }
    ],
    "Changwon": [
        { "code": "CHF", "name": "Changwon Airport", "latitude": 35.2319, "longitude": 128.6625 }
    ],
    "Seongnam": [
        { "code": "SSN", "name": "Seongnam Air Base", "latitude": 37.4522, "longitude": 127.1256 }
    ],    
    // Turkey
    "Istanbul": [
        { "code": "IST", "name": "Istanbul Airport", "latitude": 41.2756, "longitude": 28.7519 },
        { "code": "SAW", "name": "Sabiha Gökçen International Airport", "latitude": 40.8983, "longitude": 29.3092 }
    ],
    "Ankara": [
        { "code": "ESB", "name": "Esenboğa International Airport", "latitude": 40.1281, "longitude": 32.9951 }
    ],
    "Izmir": [
        { "code": "ADB", "name": "İzmir Adnan Menderes Airport", "latitude": 38.2924, "longitude": 27.1569 }
    ],
    "Bursa": [
        { "code": "YEI", "name": "Yenişehir Airport", "latitude": 40.2544, "longitude": 29.5647 }
    ],
    "Adana": [
        { "code": "ADA", "name": "Adana Şakirpaşa Airport", "latitude": 36.9822, "longitude": 35.2807 }
    ],
    "Gaziantep": [
        { "code": "GZT", "name": "Gaziantep Airport", "latitude": 36.9479, "longitude": 37.4782 }
    ],
    "Konya": [
        { "code": "KYA", "name": "Konya Airport", "latitude": 37.9792, "longitude": 32.5622 }
    ],
    "Antalya": [
        { "code": "AYT", "name": "Antalya Airport", "latitude": 36.9054, "longitude": 30.8014 }
    ],
    "Mersin": [
        { "code": "ERC", "name": "Mersin Erdemli Airport", "latitude": 36.8333, "longitude": 34.6333 }
    ],
    "Kayseri": [
        { "code": "ASR", "name": "Kayseri Airport", "latitude": 38.7742, "longitude": 35.4955 }
    ],    
    // Thailand
    "Bangkok": [
        { "code": "BKK", "name": "Suvarnabhumi Airport", "latitude": 13.6923, "longitude": 100.7506 },
        { "code": "DMK", "name": "Don Mueang International Airport", "latitude": 13.9126, "longitude": 100.6073 }
    ],
    "Nakhon Ratchasima": [
        { "code": "NAK", "name": "Nakhon Ratchasima Airport", "latitude": 14.951, "longitude": 102.0454 }
    ],
    "Chiang Mai": [
        { "code": "CNX", "name": "Chiang Mai International Airport", "latitude": 18.7683, "longitude": 98.9628 }
    ],
    "Hat Yai": [
        { "code": "HDY", "name": "Hat Yai International Airport", "latitude": 6.9332, "longitude": 100.393 }
    ],
    "Udon Thani": [
        { "code": "UTH", "name": "Udon Thani International Airport", "latitude": 17.3869, "longitude": 102.7882 }
    ],
    "Khon Kaen": [
        { "code": "KKC", "name": "Khon Kaen Airport", "latitude": 16.4646, "longitude": 102.7875 }
    ],
    "Ubon Ratchathani": [
        { "code": "UBP", "name": "Ubon Ratchathani Airport", "latitude": 15.2515, "longitude": 104.8706 }
    ]  
};

const countryCities = {
    "USA": ["New York", "Los Angeles", "Chicago", "Houston", "Miami", "San Francisco", "Las Vegas", "Seattle", "Boston", "Atlanta"],
    "Canada": ["Toronto", "Vancouver", "Montreal", "Calgary", "Ottawa", "Edmonton", "Quebec City", "Winnipeg", "Halifax", "Victoria"],
    "UK": ["London", "Manchester", "Birmingham", "Glasgow", "Liverpool", "Edinburgh", "Bristol", "Leeds", "Sheffield", "Newcastle upon Tyne"],
    "Germany": ["Berlin", "Munich", "Hamburg", "Frankfurt", "Cologne", "Stuttgart", "Düsseldorf", "Dortmund", "Bremen"],
    "France": ["Paris", "Marseille", "Lyon", "Toulouse", "Nice", "Nantes", "Strasbourg", "Montpellier", "Bordeaux", "Lille"],
    "Australia": ["Sydney", "Melbourne", "Brisbane", "Perth", "Adelaide", "Gold Coast", "Canberra", "Newcastle", "Hobart"],
    "Spain": ["Madrid", "Barcelona", "Valencia", "Seville", "Zaragoza", "Málaga", "Murcia", "Palma", "Las Palmas", "Bilbao"],
    "Italy": ["Rome", "Milan", "Naples", "Turin", "Palermo", "Genoa", "Bologna", "Florence", "Bari", "Catania"],
    "China": ["Shanghai", "Beijing", "Guangzhou", "Shenzhen", "Wuhan", "Tianjin", "Chongqing", "Chengdu", "Nanjing", "Xi'an"],
    "Japan": ["Tokyo", "Osaka", "Nagoya", "Sapporo", "Fukuoka", "Kobe", "Kyoto", "Hiroshima", "Sendai"],
    "Mexico": ["Mexico City", "Guadalajara", "Monterrey", "Puebla", "Tijuana", "León", "Juárez", "Mérida", "Acapulco"],
    "Brazil": ["São Paulo", "Rio de Janeiro", "Salvador", "Brasília", "Fortaleza", "Belo Horizonte", "Manaus", "Curitiba", "Recife", "Porto Alegre"],
    "Russia": ["Moscow", "Saint Petersburg", "Novosibirsk", "Yekaterinburg", "Nizhny Novgorod", "Kazan", "Chelyabinsk", "Omsk", "Samara", "Rostov-on-Don"],
    "India": ["Mumbai", "Delhi", "Bangalore", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Pune", "Surat", "Jaipur"],
    "South Africa": ["Johannesburg", "Cape Town", "Durban","Port Elizabeth", "Bloemfontein", "East London", "Nelspruit", "Kimberley"],
    "Argentina": ["Buenos Aires", "Córdoba", "Rosario", "Mendoza", "San Miguel de Tucumán", "La Plata", "Mar del Plata", "Salta", "Santa Fe", "San Juan"],
    "South Korea": ["Seoul", "Busan", "Incheon", "Daegu", "Daejeon", "Gwangju", "Suwon", "Ulsan", "Changwon", "Seongnam"],
    "Turkey": ["Istanbul", "Ankara", "Izmir", "Bursa", "Adana", "Gaziantep", "Konya", "Antalya", "Mersin", "Kayseri"],
    "Thailand": ["Bangkok", "Nakhon Ratchasima", "Chiang Mai", "Hat Yai", "Udon Thani", "Khon Kaen", "Ubon Ratchathani"]
};

module.exports = {
    cityAirports,
    countryCities
};