<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Curated airport catalogue
    |--------------------------------------------------------------------------
    |
    | Offline fallback for the flight "From" / "To" pickers: searched by
    | city, country, airport name or IATA code so users never have to
    | know a code (typing "Ghana" or "Luxembourg" is enough). Live
    | Duffel place suggestions (DuffelGateway::suggestPlaces) extend
    | this list at runtime; curated entries win on duplicates so the
    | labels stay in the "City, Country - Airport Name (CODE)" format.
    | Extend by config only — the submitted value is always the code.
    |
    */

    'places' => [
        // Ghana
        ['code' => 'ACC', 'name' => 'Kotoka Airport', 'city' => 'Accra', 'country' => 'Ghana', 'country_code' => 'GH'],
        ['code' => 'KMS', 'name' => 'Prempeh I Airport', 'city' => 'Kumasi', 'country' => 'Ghana', 'country_code' => 'GH'],
        ['code' => 'TKD', 'name' => 'Takoradi Airport', 'city' => 'Takoradi', 'country' => 'Ghana', 'country_code' => 'GH'],

        // Luxembourg
        ['code' => 'LUX', 'name' => 'Findel Airport', 'city' => 'Luxembourg', 'country' => 'Luxembourg', 'country_code' => 'LU'],

        // United Kingdom & Ireland
        ['code' => 'LHR', 'name' => 'Heathrow Airport', 'city' => 'London', 'country' => 'United Kingdom', 'country_code' => 'GB'],
        ['code' => 'LGW', 'name' => 'Gatwick Airport', 'city' => 'London', 'country' => 'United Kingdom', 'country_code' => 'GB'],
        ['code' => 'STN', 'name' => 'Stansted Airport', 'city' => 'London', 'country' => 'United Kingdom', 'country_code' => 'GB'],
        ['code' => 'MAN', 'name' => 'Manchester Airport', 'city' => 'Manchester', 'country' => 'United Kingdom', 'country_code' => 'GB'],
        ['code' => 'EDI', 'name' => 'Edinburgh Airport', 'city' => 'Edinburgh', 'country' => 'United Kingdom', 'country_code' => 'GB'],
        ['code' => 'DUB', 'name' => 'Dublin Airport', 'city' => 'Dublin', 'country' => 'Ireland', 'country_code' => 'IE'],

        // Western & central Europe
        ['code' => 'CDG', 'name' => 'Paris Charles de Gaulle Airport', 'city' => 'Paris', 'country' => 'France', 'country_code' => 'FR'],
        ['code' => 'ORY', 'name' => 'Paris Orly Airport', 'city' => 'Paris', 'country' => 'France', 'country_code' => 'FR'],
        ['code' => 'AMS', 'name' => 'Schiphol Airport', 'city' => 'Amsterdam', 'country' => 'Netherlands', 'country_code' => 'NL'],
        ['code' => 'BRU', 'name' => 'Brussels Airport', 'city' => 'Brussels', 'country' => 'Belgium', 'country_code' => 'BE'],
        ['code' => 'FRA', 'name' => 'Frankfurt Airport', 'city' => 'Frankfurt', 'country' => 'Germany', 'country_code' => 'DE'],
        ['code' => 'MUC', 'name' => 'Munich Airport', 'city' => 'Munich', 'country' => 'Germany', 'country_code' => 'DE'],
        ['code' => 'BER', 'name' => 'Berlin Brandenburg Airport', 'city' => 'Berlin', 'country' => 'Germany', 'country_code' => 'DE'],
        ['code' => 'ZRH', 'name' => 'Zurich Airport', 'city' => 'Zurich', 'country' => 'Switzerland', 'country_code' => 'CH'],
        ['code' => 'GVA', 'name' => 'Geneva Airport', 'city' => 'Geneva', 'country' => 'Switzerland', 'country_code' => 'CH'],

        // Southern Europe
        ['code' => 'MAD', 'name' => 'Madrid Barajas Airport', 'city' => 'Madrid', 'country' => 'Spain', 'country_code' => 'ES'],
        ['code' => 'BCN', 'name' => 'Barcelona Airport', 'city' => 'Barcelona', 'country' => 'Spain', 'country_code' => 'ES'],
        ['code' => 'FCO', 'name' => 'Rome Fiumicino Airport', 'city' => 'Rome', 'country' => 'Italy', 'country_code' => 'IT'],
        ['code' => 'MXP', 'name' => 'Milan Malpensa Airport', 'city' => 'Milan', 'country' => 'Italy', 'country_code' => 'IT'],
        ['code' => 'LIS', 'name' => 'Lisbon Airport', 'city' => 'Lisbon', 'country' => 'Portugal', 'country_code' => 'PT'],

        // West Africa
        ['code' => 'LOS', 'name' => 'Murtala Muhammed Airport', 'city' => 'Lagos', 'country' => 'Nigeria', 'country_code' => 'NG'],
        ['code' => 'ABV', 'name' => 'Nnamdi Azikiwe Airport', 'city' => 'Abuja', 'country' => 'Nigeria', 'country_code' => 'NG'],
        ['code' => 'ABJ', 'name' => 'Felix Houphouet Boigny Airport', 'city' => 'Abidjan', 'country' => "Cote d'Ivoire", 'country_code' => 'CI'],
        ['code' => 'ROB', 'name' => 'Roberts International Airport', 'city' => 'Monrovia', 'country' => 'Liberia', 'country_code' => 'LR'],
        ['code' => 'FNA', 'name' => 'Lungi Airport', 'city' => 'Freetown', 'country' => 'Sierra Leone', 'country_code' => 'SL'],
        ['code' => 'DSS', 'name' => 'Blaise Diagne Airport', 'city' => 'Dakar', 'country' => 'Senegal', 'country_code' => 'SN'],
        ['code' => 'BKO', 'name' => 'Bamako Airport', 'city' => 'Bamako', 'country' => 'Mali', 'country_code' => 'ML'],
        ['code' => 'OUA', 'name' => 'Ouagadougou Airport', 'city' => 'Ouagadougou', 'country' => 'Burkina Faso', 'country_code' => 'BF'],
        ['code' => 'LFW', 'name' => 'Gnassingbe Eyadema Airport', 'city' => 'Lome', 'country' => 'Togo', 'country_code' => 'TG'],
        ['code' => 'COO', 'name' => 'Cadjehoun Airport', 'city' => 'Cotonou', 'country' => 'Benin', 'country_code' => 'BJ'],

        // East & southern Africa
        ['code' => 'NBO', 'name' => 'Jomo Kenyatta Airport', 'city' => 'Nairobi', 'country' => 'Kenya', 'country_code' => 'KE'],
        ['code' => 'ADD', 'name' => 'Bole International Airport', 'city' => 'Addis Ababa', 'country' => 'Ethiopia', 'country_code' => 'ET'],
        ['code' => 'JNB', 'name' => 'O.R. Tambo Airport', 'city' => 'Johannesburg', 'country' => 'South Africa', 'country_code' => 'ZA'],
        ['code' => 'CPT', 'name' => 'Cape Town Airport', 'city' => 'Cape Town', 'country' => 'South Africa', 'country_code' => 'ZA'],
        ['code' => 'CAI', 'name' => 'Cairo International Airport', 'city' => 'Cairo', 'country' => 'Egypt', 'country_code' => 'EG'],
        ['code' => 'CMN', 'name' => 'Mohammed V Airport', 'city' => 'Casablanca', 'country' => 'Morocco', 'country_code' => 'MA'],

        // Middle East
        ['code' => 'DXB', 'name' => 'Dubai International Airport', 'city' => 'Dubai', 'country' => 'United Arab Emirates', 'country_code' => 'AE'],
        ['code' => 'AUH', 'name' => 'Zayed International Airport', 'city' => 'Abu Dhabi', 'country' => 'United Arab Emirates', 'country_code' => 'AE'],
        ['code' => 'DOH', 'name' => 'Hamad International Airport', 'city' => 'Doha', 'country' => 'Qatar', 'country_code' => 'QA'],
        ['code' => 'IST', 'name' => 'Istanbul Airport', 'city' => 'Istanbul', 'country' => 'Turkiye', 'country_code' => 'TR'],

        // North America
        ['code' => 'JFK', 'name' => 'John F. Kennedy Airport', 'city' => 'New York', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'EWR', 'name' => 'Newark Airport', 'city' => 'Newark', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'ORD', 'name' => "Chicago O'Hare Airport", 'city' => 'Chicago', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'ATL', 'name' => 'Hartsfield-Jackson Airport', 'city' => 'Atlanta', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'MIA', 'name' => 'Miami International Airport', 'city' => 'Miami', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'LAX', 'name' => 'Los Angeles Airport', 'city' => 'Los Angeles', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'IAD', 'name' => 'Washington Dulles Airport', 'city' => 'Washington', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'BOS', 'name' => 'Boston Logan Airport', 'city' => 'Boston', 'country' => 'United States', 'country_code' => 'US'],
        ['code' => 'YYZ', 'name' => 'Toronto Pearson Airport', 'city' => 'Toronto', 'country' => 'Canada', 'country_code' => 'CA'],
    ],

];
