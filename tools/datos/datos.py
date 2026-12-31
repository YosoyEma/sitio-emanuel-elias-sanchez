import os
D=os.path.dirname(os.path.abspath(__file__))
import json, re, unicodedata

# lugares: nombre -> (lat, lon, pais, preciso)
L = {
 "Toluca":(19.29,-99.66,"México",1),"Valencia":(39.47,-0.38,"España",1),
 "Peal de Becerro":(37.91,-3.12,"España",1),"Parla":(40.24,-3.77,"España",1),
 "Provincia de Buenos Aires":(-34.92,-57.95,"Argentina",0),"Aranjuez":(40.03,-3.60,"España",1),
 "Ávila":(40.66,-4.70,"España",1),"Güemes (Salta)":(-24.67,-65.05,"Argentina",1),
 "Carcelén":(39.10,-1.33,"España",1),"Dénia":(38.84,0.11,"España",1),
 "Villa Elisa":(-34.85,-58.08,"Argentina",1),"La Palma (Canarias)":(28.68,-17.76,"España",1),
 "Bembibre":(42.62,-6.42,"España",1),"Zona Norte del Gran Buenos Aires":(-34.49,-58.55,"Argentina",0),
 "San Isidro":(-34.47,-58.51,"Argentina",1),"Barcelona":(41.39,2.17,"España",1),
 "Vicente López":(-34.53,-58.47,"Argentina",1),"Zaragoza":(41.65,-0.88,"España",1),
 "Serradilla":(39.83,-6.14,"España",1),"La Plata":(-34.92,-57.95,"Argentina",1),
 "Córdoba":(-31.42,-64.18,"Argentina",1),"Huelva":(37.26,-6.95,"España",1),
 "Linares":(38.09,-3.64,"España",1),"Buenos Aires":(-34.60,-58.38,"Argentina",1),
 "Tres de Febrero":(-34.60,-58.56,"Argentina",1),"Burgos":(42.34,-3.70,"España",1),
 "León":(42.60,-5.57,"España",1),"Madrid":(40.42,-3.70,"España",1),
 "Soto de Sajambre":(43.13,-5.08,"España",1),"Pinamar":(-37.11,-56.86,"Argentina",1),
 "Tegucigalpa":(14.07,-87.19,"Honduras",1),"Lima":(-12.05,-77.04,"Perú",1),
 "Montevideo":(-34.90,-56.16,"Uruguay",1),"León (Guanajuato)":(21.12,-101.68,"México",1),
 "Mar del Plata":(-38.00,-57.56,"Argentina",1),"Fonfría (Zamora)":(41.62,-6.13,"España",1),
 "Nueva York":(40.71,-74.01,"Estados Unidos",1),"San Juan":(-31.54,-68.52,"Argentina",1),
 "Resistencia (Chaco)":(-27.45,-58.99,"Argentina",1),"Córdoba (Andalucía)":(37.89,-4.78,"España",1),"José León Suárez":(-34.53,-58.58,"Argentina",1),"Bogotá":(4.71,-74.07,"Colombia",1),"Alcalá de Henares":(40.48,-3.36,"España",1),"Ciudad de México":(19.43,-99.13,"México",1),"Santiago de Chile":(-33.45,-70.67,"Chile",1),"Río Cuarto":(-33.13,-64.35,"Argentina",1),"Tampa":(27.95,-82.46,"Estados Unidos",1),"Cali":(3.45,-76.53,"Colombia",1),
 "Barranquilla":(10.97,-74.80,"Colombia",1),
 # solo país (centro aproximado)
 "Colombia":(4.6,-74.1,"Colombia",0),"Argentina":(-34.0,-63.0,"Argentina",0),
 "Chile":(-33.4,-70.6,"Chile",0),"México":(23.0,-102.0,"México",0),
 "Uruguay":(-32.8,-56.0,"Uruguay",0),"España":(40.0,-3.7,"España",0),
 "Martínez (San Isidro)":(-34.49,-58.51,"Argentina",1),"Paraná":(-31.73,-60.53,"Argentina",1),"Chihuahua":(28.63,-106.07,"México",1),
 "Venezuela":(8.0,-66.0,"Venezuela",0),"Brasil":(-14.2,-51.9,"Brasil",0),"Rumania":(45.9,25.0,"Rumania",0),
}

# (título, género, nivel, reconocimiento, certamen/medio, lugar, sección, cyber, url)
P1,PR,ME,FI,PU = "Primer premio","Premio","Mención","Finalista","Publicación"
CN = True
O = [
("Hijos de algo","Libro de relatos",P1,"1.er premio","XXIII Premio Internacional de Narrativa «Ignacio Manuel Altamirano» 2026 · UAEMéx. Publicado por la Editorial de la UAEMéx (2026).","Toluca","Libros",0,"https://ri.uaemex.mx"),
("Inventario de lo que permanece","Poemario",P1,"1.er premio","XV Premio de Literatura Experimental «Sporting Club Russafa – Carlos Moreno Mínguez». Publicado en 2026.","Valencia","Libros",0,""),
("Sector de sólo lectura","Novela",P1,"1.er premio","Concurso Internacional «Latinoamérica Escribe» 2026 · Fundación Artes Multicap. En edición.","Cali","Libros",CN,""),
("Siete días para no ser lobizón","Novela",P1,"1.er premio, novela breve","I Premio Lumpi de Literatura Infantil 2026 · Lumpi Press. En edición.","Argentina","Libros",0,""),
("La daga de Tugia","Novela",PR,"2.º puesto","V Premio Internacional de Novela Ciudad Ibera de Tugia.","Peal de Becerro","Libros",0,""),
("Errores de redondeo","Poemario",FI,"Finalista","Premio de Poesía Luna de Letras 2026 · Lunetra Editorial.","Tampa","Libros",0,""),
("Todos los que no la tocaron","Cuento",P1,"1.er premio","VII Certamen Internacional de Cuento Corto · Casa Regional de Castilla-La Mancha de Parla. Casi 400 obras de 21 países.","Parla","Premios",0,""),
("República Olvidada","Cuento",P1,"1.er premio","Certamen «Memorias de Cromañón» · Provincia de Buenos Aires.","Provincia de Buenos Aires","Premios",CN,""),
("El verde que quedó ciego","Cuento",P1,"1.er premio","Certamen «A la Luz de Rusiñol». Publicado en el diario MÁS.","Aranjuez","Premios",0,""),
("Duramen","Haiku y formas breves",PR,"Accésit, tanka","III Certamen «Ávila Vuela» · Feria del Libro de Ávila 2026. Publicado en el libro colectivo.","Ávila","Premios",0,""),
("La sombra prohibida","Cuento",P1,"1.er puesto","I Certamen Literario «Letras al Sol» · SADE Delegación Güemes.","Güemes (Salta)","Premios",0,""),
("Talle único (Alma en Letras)","Microrrelato",P1,"1.er premio, microrrelato","IV Certamen Literario Internacional «Alma en Letras» · Academia Argentina de Literatura Moderna.","Resistencia (Chaco)","Premios",0,""),
("Ajo blando","Microrrelato",P1,"1.er premio, microrrelato","V Certamen «El Conde de Casal» · Carcelén.","Carcelén","Premios",0,""),
("A Sotavento","Microrrelato",P1,"Ganador","Certamen Literario Matria · Matria Associació de Dones. Publicado en Canfali Marina Alta.","Dénia","Premios",0,""),
("Ceniza de tilo","Cuento",P1,"Ganadora","XIX Concurso de Cuento Breve y Poesía · Biblioteca Popular Alejo Iglesias.","Villa Elisa","Premios",0,""),
("Archivo muerto","Poesía",P1,"Ganadora, poesía adultos","XIX Concurso de Cuento Breve y Poesía · Biblioteca Popular Alejo Iglesias.","Villa Elisa","Premios",0,""),
("Haiku (KOMA)","Haiku y formas breves",P1,"Uno de los tres ganadores","Concurso de Ediciones Japonistas. Publicado en la revista KOMA n.º 1.","Chile","Premios",0,"https://heyzine.com/flip-book/36c0c862eb.html"),
("A contraluz","Poesía",PR,"2.º lugar (Plata)","The November Three · revista The Poetry Elite. Publicado en Noel Obscura (invierno de 2026).","Rumania","Premios",0,""),
("Ceniza y malla","Cuento",PR,"2.º premio","II Concurso de Relato Breve «Yeleina Acosta Acosta» · Colectivo Violetas LGTBI.","La Palma (Canarias)","Premios",0,""),
("Romance de las dos cuerdas","Poesía",PR,"2.º premio","XII Certamen de Poesía «El Señor de Bembibre».","Bembibre","Premios",0,""),
("Ti scrivo in una lingua che non capisci","Poesía",PR,"2.º premio, italiano","XVIII Premio «José Carlos Capparelli» · ASBAN. 652 obras de 23 países.","Martínez (San Isidro)","Premios",0,""),
("A oscuras al compás","Cuento",PR,"2.º premio","XXII Certamen de Cuento · Centro Cultural del Tango Zona Norte.","San Isidro","Premios",0,""),
("El cuerpo se acuerda","Poesía",PR,"2.º premio (compartido)","XXVI Certamen Poético · Centro Cultural del Tango Zona Norte.","San Isidro","Premios",0,""),
("Es marzo","Poesía",PR,"3.er puesto","Concurso de Poesía · Revista Crítica No Especializada y Entre Tantos Editora.","Argentina","Premios",0,""),
("Simulacro","Poesía",PR,"3.er premio","I Certamen Versos: Veus · Casal de la Trinitat Nova. 407 obras.","Barcelona","Premios",0,""),
("Raíz nueva","Poesía",PR,"3.er puesto","Concurso «Ecos del pasado, voces del presente» · Museo y Archivo de Vicente López.","Vicente López","Premios",0,""),
("Bruxismo","Poesía",PR,"3.er lugar, poesía","X Premio «Letras de Iberoamérica» · revista En sentido figurado.","México","Premios",0,""),
("El loro","Otras formas",PR,"3.er premio","VIII Concurso «Epitafios para el Cementerio de Torrero» · Ayuntamiento de Zaragoza.","Zaragoza","Premios",0,""),
("Arqueología Recursiva","Cuento",PR,"4.º puesto","I Concurso de Ciencia Ficción «Umbral» · Ghazal Editorial. Finalista de «Errores del tiempo».","Bogotá","Premios",CN,""),
("Devolución","Cuento",PR,"Accésit","V Certamen «Agustín Sánchez Rodrigo» · Ayuntamiento de Serradilla.","Serradilla","Premios",0,""),
("Las instrucciones de mi padre","Cuento",ME,"Mención de honor (6.º puesto)","II Concurso de Escritura «Relato Vivo» · Ghazal Editorial.","Bogotá","Premios",0,""),
("Bye","Poesía",ME,"1.ª mención de honor","1.º Concurso Provincial de Poesía y Ajedrez «GM Sandro Mareco» · UNLP.","La Plata","Premios",0,"https://ajedrezunlp.blogspot.com/2026/12/obras-ganadoras-del-primer-concurso.html"),
("Pintura fresca","Cuento",ME,"Mención especial","«Escritos al primer amor» · Belgrano Cultura. Más de 150 escritores de 11 países.","Córdoba","Premios",0,""),
("Despertar","Cuento",PU,"Antología","Concurso «Cortito y al pie» · Editorial Camalote.","Paraná","Cyber Náufrago",CN,""),
("Nueva Venecia","Cuento",PU,"Antología","Concurso de Relato Breve «Osvaldo Soriano».","La Plata","Cyber Náufrago",CN,""),
("Ciclo de lavado","Cuento",PU,"Antología","I Concurso de Ciencia Ficción «Umbral» · Ghazal Editorial. Antología «Mundos de aquí y de allá».","Bogotá","Cyber Náufrago",CN,""),
("Actualización 4.7","Microrrelato",FI,"Finalista","Certamen Literario «100 de 100».","España","Cyber Náufrago",CN,""),
("Lo que no puedo borrar","Microrrelato",PU,"Seleccionado","I Certamen de Microrrelatos · Festival Literario Atlántica.","Huelva","Cyber Náufrago",CN,""),
("El Ojo Que Parpadea","Cuento",FI,"Finalista","VI Concurso Letraheridos. Publicado en la Revista Letraheridos n.º 48.","Barcelona","Cyber Náufrago",CN,"https://letraheridos.es/2026/08/24/revista-letraheridas-482026-agosto-ano-8/"),
("El peso de la galena","Cuento",FI,"Finalista","Concurso «Mi Semana Santa» · Cofradía del Santo Entierro de Cristo.","Linares","Cyber Náufrago",CN,""),
("La dispensa","Cuento",FI,"Finalista","Concurso «Un café, una historia» · Programa Bares Notables, Ciudad de Buenos Aires.","Buenos Aires","Narrativa",0,""),
("La corrección","Cuento",FI,"Finalista","Premio de Literatura Tres de Febrero 2026 · SADE Tres de Febrero.","Tres de Febrero","Narrativa",0,""),
("El remate","Cuento",FI,"Finalista","I Certamen «Masacre de San Patricio – Mártires Palotinos».","Buenos Aires","Narrativa",0,""),
("Perlas de Baily","Microrrelato",FI,"Finalista","Concurso «Un eclipse, mil historias» · Diputación de Burgos.","Burgos","Narrativa",0,""),
("Surmenage","Cuento",FI,"Finalista","III Concurso Fábulis de Relatos Históricos.","Argentina","Narrativa",0,""),
("La bocamina","Cuento",FI,"Finalista","Concurso «La Anomalía» · Ediciones Vértigo (Editorial Etérea).","Colombia","Narrativa",0,""),
("La comunión","Cuento",PR,"2.º lugar","Concurso de cuento «Objetos» · Comunidad Literaria Establo de Letras. Uno de los cinco finalistas.","Santiago de Chile","Premios",0,""),
("Por aquí todo bien","Cuento",FI,"Entre los quince primeros","I Concurso «Reina Urraca I de León».","León","Narrativa",0,""),
("Levante la mano cuando lo escuche","Cuento",FI,"Finalista","VII edición de «El Rinoceronte de Oro» · Revista Pájaro Azul. Más de 600 textos.","Madrid","Narrativa",0,""),
("Treinta y dos","Cuento",FI,"Finalista","I Certamen Literario Océanos de Tinta.","Alcalá de Henares","Narrativa",0,""),
("La última exposición","Cuento",FI,"Finalista","3.er Concurso de Relatos de Ciencia Ficción · El discurso de la imagen.","España","Narrativa",0,""),
("Punto y raya","Microrrelato",FI,"Finalista","XIII Concurso de Microrrelatos «El Roblón» · Asociación Félix de Martino.","Soto de Sajambre","Narrativa",0,""),
("El idioma de los perros","Cuento",PU,"Revista","Revista Latinoamericana Mal de Ojo.","Chile","Narrativa",0,"https://revistamaldeojo.cl/el-idioma-de-los-perros-por-emanuel-elias-sanchez/"),
("Cría","Cuento",PU,"Revista","El Nahual Errante n.º 23.","Ciudad de México","Narrativa",0,""),
("El que volvió del continente","Cuento",PU,"Revista","Revista Mordedor n.º 10.","Uruguay","Narrativa",0,""),
("Fe de erratas","Microrrelato",PU,"Revista","Altoparlante n.º 5 · Editorial Universitaria UNAH.","Tegucigalpa","Narrativa",0,""),
("El taller de chapa","Cuento",PU,"Revista","Argentina 360, 4.ª edición.","Buenos Aires","Narrativa",0,""),
("Ruidos molestos","Cuento",PU,"Revista","Revista Literaria Distancia n.º 6.","México","Narrativa",0,""),
("Apagón","Cuento",PU,"Revista","El Cochayuyo, tomo II · Ediciones Nueva Documentas.","Santiago de Chile","Narrativa",0,""),
("El jardín de las plantas sin nombre","Cuento",PU,"Revista","Gaceta Queer n.º 12.","Ciudad de México","Narrativa",0,""),
("Sin figura","Cuento",PU,"Revista","Gaceta Queer n.º 13.","Ciudad de México","Narrativa",0,""),
("Memoria muscular","Cuento",PU,"Revista","PACTUM «Fleshunger».","Ciudad de México","Narrativa",0,"https://www.calameo.com/read/007505240d6ae926e9f46"),
("Latencia","Cuento",PU,"Revista","PACTUM «War Post-Mortem». Firmado como Cyber Náufrago.","Ciudad de México","Narrativa",CN,"https://www.calameo.com/read/007505240a6a26b5a68f7"),
("Las mujeres que no lloraban","Cuento",ME,"Mención honrosa","IV Concurso de Cuentos de la Asociación Peruano China (APCH).","Lima","Premios",0,""),
("En cómodas cuotas","Cuento",PU,"Revista","Revista Periferias n.º IV, convocatoria «Imaginar desde los márgenes».","Brasil","Narrativa",0,""),
("Nunca olvides que no fue debilidad","Otras formas",PU,"Antología","11.º Concurso Internacional Versos Compartidos, libro «Nunca Olvides».","Montevideo","Narrativa",0,""),
("El vuelto exacto","Cuento",PU,"Antología","«Las horas del alba» · La Hora del Cuento.","Río Cuarto","Narrativa",0,""),
("Cinco y cuarenta","Cuento",PU,"Antología","«Pequeñas anomalías» · La Hora del Cuento.","Río Cuarto","Narrativa",0,""),
("Pausa de hidratación","Cuento",PU,"Antología","«Goles que cuentan: Mujeres en el fútbol» · Universidad Iberoamericana León.","León (Guanajuato)","Narrativa",0,""),
("Pronunciación","Cuento",PU,"Antología","II Concurso de Escritura «Relato Vivo».","Bogotá","Narrativa",0,""),
("Una vez","Cuento",PU,"Antología","«90 años de memoria y relatos» · Una Página Propia Editorial.","España","Narrativa",0,""),
("La fiesta ajena","Cuento",PU,"Antología","Concurso «22 de junio de 1986» · Revista Meta-Sentidos en juego.","Argentina","Narrativa",0,""),
("Nadie la pintó","Cuento",PU,"Antología","Antología de terror conurbano · Obrador Editorial Artesanal.","José León Suárez","Narrativa",0,""),
("El remedio no autorizado","Cuento",PU,"Antología","«Huellas de Mujer 2» · Mujeres para el Diálogo y la Educación.","Madrid","Narrativa",0,""),
("Fondeo","Cuento",PU,"Antología","Concurso «Con vista al mar» · Cepes Ediciones.","Mar del Plata","Narrativa",0,""),
("El inventario","Microrrelato",PU,"Antología","«Lo hermoso es vivir» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("La deuda del panadero","Microrrelato",PU,"Antología","«Lo hermoso es vivir» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("Lo que aprendió a no decir","Microrrelato",PU,"Antología","«Lo hermoso es vivir» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("A su izquierda","Cuento",PU,"Antología","«Amores náufragos» · La Hora del Cuento.","Río Cuarto","Narrativa",0,""),
("Lo que también se pierde","Cuento",PU,"Antología","«Amores náufragos» · La Hora del Cuento.","Río Cuarto","Narrativa",0,""),
("Agua a la cabeza","Cuento",PU,"Antología","«Se busca futuro» (Cyberpunk / Hopepunk) · revista Fragmentos del Sur. Edición digital.","","Narrativa",CN,""),
("El pirata sabía","Microrrelato",PU,"Antología","V Concurso Internacional de Microrrelatos «Entre piratas anda el micro» · Diversidad Literaria.","Madrid","Narrativa",0,""),
("El currículum del infiltrado","Cuento",PU,"Antología","«Defensem la Cinètika. Narra Karcelona».","Barcelona","Narrativa",0,""),
("Trenza torcida","Cuento",PU,"Antología","«Rumbos de papel» · PuertaBlanca Ediciones.","Río Cuarto","Narrativa",0,""),
("Con o sin laurel","Cuento",PU,"Antología","«Rumbos de papel» · PuertaBlanca Ediciones.","Río Cuarto","Narrativa",0,""),
("Antoce","Cuento",PU,"Antología","III Premio Memoria Escolar Rural · Ayuntamiento de Fonfría y Universidad de Salamanca.","Fonfría (Zamora)","Narrativa",0,""),
("Aire prestado","Cuento",PU,"Antología","«Mientras algo comienza» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("Dice que sos muy lista","Cuento",PU,"Antología","«Mientras algo comienza» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("Fe de erratas (Trazo Lunar)","Cuento",PU,"Antología","«Mientras algo comienza» · Trazo Lunar Editora.","Río Cuarto","Narrativa",0,""),
("Costado","Poesía",FI,"Finalista","I Concurso Nacional de Poesía · Biblioteca Popular Manuel Belgrano.","Pinamar","Poesía",0,""),
("Te lo digo con las manos","Poesía",PU,"Antología","11.º Concurso Versos Compartidos, libro «El Amor».","Montevideo","Poesía",0,""),
("Custodio","Haiku y formas breves",PU,"Antología","12.º Certamen de Siglema 575 · Scriba NYC.","Nueva York","Poesía",0,""),
("Haiku (Hotaru)","Haiku y formas breves",PU,"Antología","«Flores en la acera» · II Certamen de Haiku Hotaru.","Córdoba (Andalucía)","Poesía",0,""),
("El caldo","Poesía",PU,"Antología","Antología Poesía Postal 2027 · Almas Viejas Editorial.","Chihuahua","Poesía",0,""),
("Talle único","Poesía",PU,"Revista","Revista Explorando Arte y Cultura de Latinoamérica n.º 3.","Cali","Poesía",0,""),
("Endoparásito","Poesía",PU,"Revista","PACTUM «War Post-Mortem» y selección anual «In Sulfur We Trust». Firmado como Cyber Náufrago.","Ciudad de México","Poesía",CN,"https://www.calameo.com/read/007505240a6a26b5a68f7"),
("El cuerpo no distingue","Poesía",PU,"Revista","PACTUM «Fleshunger».","Ciudad de México","Poesía",0,"https://www.calameo.com/read/007505240d6ae926e9f46"),
("Aura","Poesía",PU,"Revista","Revista Cuerpescritura n.º 5 · Universidad Nacional de San Juan.","San Juan","Poesía",0,""),
("El primer borrador","Poesía",PU,"Revista","El Cochayuyo, tomo I.","Santiago de Chile","Poesía",0,""),
("Para toda ocasión y Mejoría","Poesía",PU,"Revista","El Cochayuyo, tomo II.","Santiago de Chile","Poesía",0,""),
("Nadie apagó","Poesía",PU,"Revista","Dogevena: Silentia.","Ciudad de México","Poesía",0,"https://www.calameo.com/read/0075052406b13c2ef3dfd"),
("Tres poemas en «Gritos en Susurros»","Poesía",PU,"Antología","Sello Editorial Poesía Increíble.","Venezuela","Poesía",0,""),
("Lo que dicen las tijeras","Poesía",PU,"Antología","«Las horas del alba» · La Hora del Cuento.","Río Cuarto","Poesía",0,""),
("Telegrama de renuncia y Las paralelas","Poesía",PU,"Antología","«Poemas para el camino» · La Hora del Cuento.","Río Cuarto","Poesía",0,""),
("Lo que dura la ropa de alguien que se fue","Poesía",PU,"Antología","«Lo hermoso es vivir» · Trazo Lunar Editora.","Río Cuarto","Poesía",0,""),
("Tres haikus en «Poemas en espera»","Haiku y formas breves",PU,"Antología","PuertaBlanca Ediciones.","Río Cuarto","Poesía",0,""),
("Nenito","Poesía",PU,"Antología","«Mientras algo comienza» · Trazo Lunar Editora.","Río Cuarto","Poesía",0,""),
("Diez poemas","Poesía",PU,"Revista","Revista digital Flor de Ave.","Buenos Aires","Poesía",0,""),
("Programar, medir, competir","Ensayo",PU,"Revista","Fluctuaciones. Revista de ciencias sociales y humanidades n.º 1.","Barranquilla","Ensayo",0,""),
]

def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii","ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+","-",s).strip("-")

out=[]
for t,g,n,r,c,lug,sec,cn,url in O:
    d=dict(id=slug(t),t=t,g=g,n=n,r=r,c=c,sec=sec,cn=bool(cn),url=url)
    if lug:
        la,lo,pa,pr=L[lug]
        d.update(lugar=lug if pr or lug.startswith(("Zona","Provincia")) else "",pais=pa,lat=la,lon=lo,preciso=bool(pr))
    else:
        d.update(lugar="",pais="Sin dato",lat=None,lon=None,preciso=False)
    out.append(d)
DED={"surmenage","cria","el-remate"}
for d in out:
    if d["id"] in DED: d["ded"]=True
import unicodedata
_ns={}; exec(open(os.path.join(D,"picks.py")).read(),_ns)
_nf=lambda s:unicodedata.normalize("NFC",s).lower()
FR={_nf(t):x for t,f,x in _ns["P"]}
for d in out:
    x=FR[_nf(d["t"])]
    if not re.search(r"Poes|Haiku|Poemario|forma",d["g"]):
        x=re.sub(r"(?<!\n)\n(?!\n)"," ",x)
    elif "\n\n" in x and not re.search(r"(?<!\n)\n(?!\n)",x):
        x=x.replace("\n\n","\n")
    d["frag"]=x
import csv
EN={r["id"]:r for r in csv.DictReader(open(os.path.join(D,"enlaces.tsv")),delimiter="\t")}
for d in out:
    d["ut"]="obra" if d["url"] else ""
    if d["id"] in EN:
        d["url"]=EN[d["id"]]["url"]; d["ut"]=EN[d["id"]]["tipo"]
assert not set(EN)-{d["id"] for d in out}
CE={r["id"]:r["archivo"] for r in csv.DictReader(open(os.path.join(D,"certificados.tsv")),delimiter="\t")}
for d in out:
    d["cert"]=CE.get(d["id"],"")
assert not set(CE)-{d["id"] for d in out}
# Publicaciones anunciadas que todavía no consta que hayan salido: la ficha lo dice en «Publicación». Al salir, se borra la línea
PV={r["id"]:r["texto"] for r in csv.DictReader(open(os.path.join(D,"previstas.tsv")),delimiter="\t")}
assert not set(PV)-{d["id"] for d in out}
for d in out:
    if d["id"] in PV: d["prev"]=PV[d["id"]]
# Aclaraciones de la ficha: «fecha» reemplaza la frase de la fecha; «suma» se agrega al final de los datos;
# «pub» es la frase de la publicación cuando el certamen y el libro se llaman distinto
for r in csv.DictReader(open(os.path.join(D,"notas.tsv")),delimiter="\t"):
    d=next(d for d in out if d["id"]==r["id"]); assert r["tipo"] in ("fecha","suma","pub"); d.setdefault("nota",{})[r["tipo"]]=r["texto"]
# Año: el de la fecha del resultado. Las obras sin fecha son de 2026, salvo que se anoten acá: ANIO={"id":2027}
ANIO={}
for d in out: d["anio"]=ANIO.get(d["id"],2026)
exec(open(os.path.join(D,"certamenes.py")).read())
assert set(C)=={d["id"] for d in out}, set(C)^{d["id"] for d in out}
for d in out:
    cer,inst,ff,ft,part,_=C[d["id"]]
    d.update(cer=cer,inst=inst,ff=ff,ft=ft,part=part)
    if ff: d["anio"]=int(ff[:4])
assert len({d["id"] for d in out})==len(out)
for o in out:
    if o["id"]=="ti-scrivo-in-una-lingua-che-non-capisci": o["lang"]="it"  # 'lang': idioma de la obra cuando no es español
import collections
print(len(out), collections.Counter(d["pais"] for d in out).most_common())
print(collections.Counter(d["g"] for d in out)); print(collections.Counter(d["n"] for d in out))

# Copia al sitio: src/obras.json y public/obras.json (el certificado lleva "/" adelante)
for o in out:
    if o.get("cert") and not o["cert"].startswith("/"): o["cert"]="/"+o["cert"]
R=os.path.dirname(os.path.dirname(D))
nuevo=json.dumps(out,ensure_ascii=False)
if open(os.path.join(R,"src/obras.json")).read()!=nuevo:  # si algo cambió, Notas muestra la fecha de hoy
    import datetime
    open(os.path.join(R,"src/revision.json"),"w").write(json.dumps({"fecha":datetime.date.today().isoformat()})+"\n")
for p in ("src/obras.json","public/obras.json"):
    open(os.path.join(R,p),"w").write(nuevo)
