export interface LegalCorpusEntry {
  id: string;
  area: string;
  lawName: string;
  boeId: string;
  keywords: string[];
  keyArticles: string[];
  statutoryDeadlines: string[];
  verifiedSummary: string;
}

export const SPANISH_LEGAL_CORPUS: LegalCorpusEntry[] = [
  {
    id: "ce-1978",
    area: "Derecho Constitucional",
    lawName: "Constitución Española de 1978",
    boeId: "BOE-A-1978-31229",
    keywords: [
      "constitucion", "constitucional", "derechos fundamentales", "amparo", "igualdad",
      "tutela judicial", "indefension", "legalidad", "propiedad", "empresa",
      "detencion", "domicilio", "competencias", "estado", "comunidades autonomas",
      "tribunal constitucional", "inconstitucionalidad", "recurso de amparo"
    ],
    keyArticles: [
      "Art. 1 CE: España se constituye en un Estado social y democrático de Derecho.",
      "Art. 9.3 CE: Principios de legalidad, jerarquía normativa, publicidad de las normas, irretroactividad de disposiciones sancionadoras no favorables o restrictivas de derechos individuales, seguridad jurídica e interdicción de la arbitrariedad.",
      "Art. 14 CE: Igualdad ante la ley sin discriminación.",
      "Art. 17.2 CE: La detención preventiva no podrá durar más del tiempo estrictamente necesario (máximo 72 horas).",
      "Art. 18 CE: Derecho al honor, intimidad personal y familiar, propia imagen, inviolabilidad del domicilio y secreto de las comunicaciones.",
      "Art. 24 CE: Derecho a la tutela judicial efectiva sin que en ningún caso pueda producirse indefensión; presunción de inocencia y asistencia letrada.",
      "Art. 25 CE: Principio de legalidad penal y sancionadora (nullum crimen, nulla poena sine lege) y non bis in idem.",
      "Art. 33 CE: Derecho a la propiedad privada y función social; expropiación solo por causa justificada de utilidad pública o interés social mediante indemnización.",
      "Art. 38 CE: Libertad de empresa en el marco de la economía de mercado.",
      "Art. 53 CE: Vinculación de los poderes públicos y recurso de amparo ante el Tribunal Constitucional para arts. 14 a 29 y objeción de conciencia (art. 30).",
      "Arts. 148-149 CE: Distribución de competencias entre Comunidades Autónomas y competencias exclusivas del Estado (art. 149.1.6ª legislación mercantil, penal y penitenciaria; 149.1.8ª legislación civil; 149.1.18ª procedimiento administrativo común y contratos administrativos).",
      "Arts. 159-165 CE: Composición y competencias del Tribunal Constitucional (recurso y cuestión de inconstitucionalidad, amparo, conflictos de competencia)."
    ],
    statutoryDeadlines: [
      "Detención preventiva máxima: 72 horas (art. 17.2 CE).",
      "Recurso de amparo ante el TC (LOTC art. 43-44): 20 días hábiles desde notificación de resolución administrativa agotada vía judicial / 30 días hábiles desde resolución judicial firme.",
      "Recurso de inconstitucionalidad (LOTC art. 33): 3 meses desde publicación de la ley (ampliable a 9 meses en comisión bilateral)."
    ],
    verifiedSummary: "Norma suprema del ordenamiento jurídico español. Establece el marco de derechos fundamentales (Sección 1ª Cap. II Tít. I, arts. 15-29 con protección reforzada), garantías procesales (art. 24) y el reparto competencial Estado-CCAA (arts. 148-149)."
  },
  {
    id: "codigo-civil",
    area: "Derecho Civil",
    lawName: "Código Civil (Real Decreto de 24 de julio de 1889)",
    boeId: "BOE-A-1889-4763",
    keywords: [
      "codigo civil", "civil", "contrato", "obligaciones", "incumplimiento", "resolucion",
      "daños", "perjuicios", "responsabilidad civil", "extracontractual", "prescripcion",
      "caducidad", "nulidad", "anulabilidad", "compraventa", "arrendamiento", "propiedad",
      "posesion", "usucapion", "herencia", "sucesiones", "legitima", "testamento",
      "buena fe", "abuso de derecho", "vicios", "consentimiento", "discapacidad"
    ],
    keyArticles: [
      "Art. 1 CC: Fuentes del ordenamiento jurídico español: la ley, la costumbre y los principios generales del derecho.",
      "Art. 7 CC: Ejercicio de los derechos conforme a las exigencias de la buena fe; la ley no ampara el abuso del derecho.",
      "Arts. 249-300 CC (reforma Ley 8/2021): Medidas de apoyo a las personas con discapacidad para el ejercicio de su capacidad jurídica (guarda de hecho, curatela, defensor judicial).",
      "Art. 1091 CC: Las obligaciones que nacen de los contratos tienen fuerza de ley entre las partes contratantes.",
      "Arts. 1100-1107 CC: Mora del deudor e indemnización de daños y perjuicios (daño emergente y lucro cesante).",
      "Art. 1124 CC: Facultad de resolver las obligaciones recíprocas si uno de los obligados no cumpliere lo que le incumbe, con resarcimiento de daños.",
      "Art. 1255 CC: Autonomía de la voluntad: los contratantes pueden establecer pactos, cláusulas y condiciones siempre que no sean contrarios a las leyes, a la moral ni al orden público.",
      "Art. 1261 CC: Requisitos esenciales del contrato: consentimiento de los contratantes, objeto cierto y causa de la obligación.",
      "Art. 1301 CC: Acción de anulabilidad dura 4 años.",
      "Arts. 1445-1537 CC: Contrato de compraventa, saneamiento por evicción y por vicios ocultos (acción redhibitoria/quanti minoris en 6 meses, art. 1490 CC).",
      "Art. 1902 CC: Responsabilidad civil extracontractual: el que por acción u omisión causa daño a otro interviniendo culpa o negligencia está obligado a reparar el daño causado.",
      "Art. 1903 CC: Responsabilidad por hecho ajeno (padres, tutores, empresarios por sus dependientes).",
      "Arts. 1955-1968 CC: Usucapión y prescripción extintiva de acciones."
    ],
    statutoryDeadlines: [
      "Acciones personales sin plazo especial: 5 años (art. 1964.2 CC, tras Ley 42/2015).",
      "Acción de responsabilidad extracontractual (art. 1902) y defensa de posesión: 1 año (art. 1968 CC).",
      "Honorarios profesionales, suministros y servicios periódicos: 3 años (art. 1967 CC).",
      "Acción de anulabilidad contractual: 4 años (art. 1301 CC).",
      "Vicios ocultos en compraventa civil: 6 meses desde entrega (art. 1490 CC).",
      "Acción hipotecaria: 20 años (art. 1964.1 CC); acciones reales sobre inmuebles: 30 años (art. 1963 CC)."
    ],
    verifiedSummary: "Regula fuentes del derecho, persona y medidas de apoyo, derechos reales, obligaciones y contratos, responsabilidad civil contractual y extracontractual, familia, sucesiones y prescripción (tener en cuenta derechos civiles forales/autonómicos en Aragón, Baleares, Cataluña, Galicia, Navarra y País Vasco)."
  },
  {
    id: "codigo-mercantil",
    area: "Derecho Mercantil y Societario",
    lawName: "Código de Comercio (RD 22/08/1885), LSC (RDL 1/2010), TRLC (RDL 1/2020) y Ley 3/2004",
    boeId: "BOE-A-1885-6627 / BOE-A-2010-10544 / BOE-A-2020-4859",
    keywords: [
      "mercantil", "comercio", "sociedad", "sociedades", "sl", "sa", "administrador",
      "junta", "socios", "capital", "concurso", "concursal", "insolvencia", "quiebra",
      "morosidad", "factura", "pagare", "cheque", "letra", "competencia desleal",
      "pacto de socios", "responsabilidad administradores", "disolucion", "contabilidad"
    ],
    keyArticles: [
      "Arts. 25-49 CCom: Obligaciones contables del empresario; conservación de libros, correspondencia y justificantes durante 6 años (art. 30 CCom).",
      "Arts. 50-63 CCom: Disposiciones generales sobre contratos de comercio (perfección, prueba, interpretación).",
      "Arts. 325-345 CCom: Compraventa mercantil (reclamación por vicio o defecto de cantidad/calidad a la vista al recibir o en 4 días si embalada; vicios internos 30 días, art. 342 CCom).",
      "Art. 4 LSC (RDL 1/2010, reforma Ley 18/2022 Crea y Crece): Capital social mínimo de SL desde 1 € (con reserva legal del 20% hasta alcanzar 3.000 €) o 3.000 € ordinario; SA mínimo 60.000 €.",
      "Arts. 225-232 LSC: Deberes de diligente administración y lealtad de los administradores sociales.",
      "Arts. 236-241 LSC: Acción social e individual de responsabilidad contra administradores.",
      "Art. 363 y 367 LSC: Causas de disolución (pérdidas que reduzcan patrimonio neto por debajo de la mitad del capital social) y responsabilidad solidaria de administradores por deudas posteriores si no convocan junta en 2 meses.",
      "Art. 205 LSC: Impugnación de acuerdos sociales (caducidad 1 año general; 40 días en sociedades cotizadas).",
      "Art. 5 TRLC (RDL 1/2020 y Ley 16/2022): Deber del deudor de solicitar la declaración de concurso dentro de los 2 meses siguientes a conocer o deber conocer su estado de insolvencia actual.",
      "Art. 4 Ley 3/2004 (Morosidad): Plazo de pago en operaciones comerciales entre empresas de 30 días naturales ampliable por pacto hasta un máximo de 60 días naturales."
    ],
    statutoryDeadlines: [
      "Conservación de libros contables y documentación mercantil: 6 años (art. 30 CCom).",
      "Vicios internos ocultos en compraventa mercantil: 30 días desde entrega (art. 342 CCom).",
      "Convocatoria de junta por causa legal de disolución: 2 meses (art. 365 LSC).",
      "Solicitud de concurso de acreedores desde insolvencia actual: 2 meses (art. 5 TRLC).",
      "Plazo máximo de pago entre empresas (Ley 3/2004): 60 días naturales (no ampliable por pacto)."
    ],
    verifiedSummary: "Marco de contratación empresarial, sociedades de capital (SL/SA), responsabilidad de administradores, insolvencia y reestructuración concursal, morosidad comercial, títulos valores (Ley 19/1985) y competencia."
  },
  {
    id: "codigo-penal",
    area: "Derecho Penal",
    lawName: "Código Penal (Ley Orgánica 10/1995)",
    boeId: "BOE-A-1995-25444",
    keywords: [
      "penal", "delito", "delitos", "pena", "prision", "multa", "estafa", "hurto",
      "robo", "apropiacion indebida", "administracion desleal", "falsedad", "prevaricacion",
      "cohecho", "malversacion", "blanqueo", "compliance", "persona juridica", "lesiones",
      "amenazas", "coacciones", "alcoholemia", "seguridad vial", "fiscal", "hacienda",
      "prescripcion delito", "atenuante", "agravante", "eximente", "legitima defensa"
    ],
    keyArticles: [
      "Arts. 1-5 CP: Principio de legalidad penal, irretroactividad salvo ley penal más favorable (art. 2.2) y exigencia de dolo o imprudencia (art. 5).",
      "Art. 20 CP: Causas eximentes de responsabilidad criminal (enajenación, legítima defensa art. 20.4, estado de necesidad art. 20.5, miedo insuperable).",
      "Art. 21 CP: Circunstancias atenuantes (confesión art. 21.4, reparación del daño art. 21.5, dilaciones indebidas art. 21.6).",
      "Art. 31 bis CP: Responsabilidad penal de las personas jurídicas y eficacia eximente/atenuante de modelos de organización y prevención de delitos (compliance).",
      "Art. 131 CP: Prescripción de los delitos según la pena máxima señalada por la ley.",
      "Art. 234 CP: Hurto (delito menos grave desde >400 €; delito leve ≤400 € salvo multirreincidencia).",
      "Arts. 237-242 CP: Robo con fuerza en las cosas o con violencia/intimidación.",
      "Arts. 248-251 CP: Estafa (tipo básico >400 €; subtipos agravados art. 250 como vivienda, >50.000 €, abuso de relaciones personales).",
      "Art. 252 y 253 CP: Administración desleal y apropiación indebida.",
      "Art. 305 CP: Delito contra la Hacienda Pública cuando la cuota defraudada exceda de 120.000 € por tributo y periodo.",
      "Arts. 319-320 CP: Delitos sobre la ordenación del territorio y el urbanismo (construcción no autorizable y prevaricación urbanística).",
      "Arts. 390-399 CP: Falsedad en documento público, oficial, mercantil o privado.",
      "Arts. 404, 419, 432 CP: Prevaricación administrativa, cohecho y malversación."
    ],
    statutoryDeadlines: [
      "Prescripción de delitos (art. 131 CP): 20 años (pena máx. ≥15 años); 15 años (>10 y <15); 10 años (>5 y ≤10); 5 años (los demás delitos); 1 año (delitos leves, injuria y calumnia). Delitos de lesa humanidad/genocidio/terrorismo con muerte: imprescriptibles.",
      "Cancelación de antecedentes penales (art. 136 CP): 6 meses (penas leves), 2 años (≤12 meses o imprudentes), 3 años (restantes menos graves <3 años), 5 años (≥3 años), 10 años (penas graves)."
    ],
    verifiedSummary: "Regula la parte general del delito, penas, medidas de seguridad, responsabilidad penal corporativa (compliance), prescripción, y tipos penales patrimoniales, socioeconómicos, urbanísticos, documentales, viales y contra la Administración."
  },
  {
    id: "urbanismo-vivienda",
    area: "Urbanismo, Suelo, Arrendamientos y Propiedad Horizontal",
    lawName: "TRLSRU (RDL 7/2015), LAU (Ley 29/1994), LPH (Ley 49/1960) y Ley 12/2023",
    boeId: "BOE-A-2015-11723 / BOE-A-1994-26003 / BOE-A-1960-10906",
    keywords: [
      "urbanismo", "suelo", "licencia", "obra", "edificacion", "plan general", "pgou",
      "rural", "urbanizado", "urbano", "urbanizable", "disciplina urbanistica",
      "restauracion legalidad", "expropiacion", "arrendamiento", "alquiler", "lau",
      "fianza", "desahucio", "vivienda", "propiedad horizontal", "comunidad propietarios",
      "derrama", "junta propietarios", "declaracion responsable", "silencio urbanistico"
    ],
    keyArticles: [
      "Art. 148.1.3ª CE y TRLSRU (RDL 7/2015): Las Comunidades Autónomas ostentan la competencia exclusiva en ordenación del territorio y urbanismo; el Estado fija las condiciones básicas de igualdad, situaciones del suelo y valoraciones.",
      "Art. 11.4 TRLSRU: Carácter negativo (desestimatorio) del silencio administrativo en solicitudes de licencia urbanística para actos de transformación, edificación de nueva planta, parcelaciones y primera ocupación.",
      "Art. 21 TRLSRU: Dos situaciones básicas del suelo en el ordenamiento estatal: suelo rural y suelo urbanizado (sin perjuicio de la clasificación urbanística autonómica: urbano, urbanizable, no urbanizable).",
      "Arts. 34-41 TRLSRU: Criterios legales de valoración del suelo rural (capitalización de renta real o potencial) y suelo urbanizado.",
      "Art. 319 CP: Delito urbanístico por obras de urbanización, construcción o edificación no autorizables en suelos especiales o suelo no urbanizable sin licencia.",
      "Arts. 9-10 LAU (Ley 29/1994, modificada por RDL 7/2019 y Ley 12/2023): Prórroga obligatoria del alquiler de vivienda habitual hasta 5 años (arrendador persona física) o 7 años (persona jurídica), más prórroga tácita de hasta 3 años.",
      "Art. 36 LAU: Fianza legal obligatoria de 1 mensualidad en vivienda y 2 mensualidades en uso distinto de vivienda.",
      "Arts. 17, 18 y 21 LPH (Ley 49/1960): Régimen de mayorías en junta de propietarios, impugnación de acuerdos (3 meses general / 1 año si contrarios a ley o estatutos) y reclamación de cuotas impagadas vía proceso monitorio."
    ],
    statutoryDeadlines: [
      "Impugnación de acuerdos de comunidad de propietarios (art. 18.3 LPH): 3 meses (1 año si contrarios a la ley o estatutos).",
      "Restauración de la legalidad urbanística: depende de la ley urbanística de cada Comunidad Autónoma (habitualmente entre 4 y 6 años desde la total terminación de las obras, salvo suelo protegido/zona verde donde suele ser imprescriptible).",
      "Preaviso de no renovación en alquiler de vivienda (art. 10 LAU): 4 meses el arrendador / 2 meses el arrendatario antes de finalizar el plazo mínimo."
    ],
    verifiedSummary: "Integra la legislación estatal básica del suelo y valoraciones (TRLSRU), el silencio negativo en licencias edificatorias, los delitos urbanísticos y la normativa civil de arrendamientos urbanos (LAU) y comunidades de propietarios (LPH), recordando la competencia autonómica en planeamiento y disciplina urbanística."
  },
  {
    id: "procesal-civil-penal",
    area: "Derecho Procesal (LEC y LECrim)",
    lawName: "Ley de Enjuiciamiento Civil (Ley 1/2000 y RDL 6/2023) y LECrim",
    boeId: "BOE-A-2000-323 / BOE-A-1882-6036",
    keywords: [
      "lec", "lecrim", "demanda", "contestacion", "ordinario", "verbal", "monitorio",
      "plazo", "plazos", "habiles", "agosto", "dia de gracia", "135.5", "apelacion",
      "reposicion", "casacion", "ejecucion", "medidas cautelares", "procurador",
      "abogado", "juicio", "recurso", "denuncia", "querella", "procedimiento abreviado"
    ],
    keyArticles: [
      "Arts. 130-135 LEC: Cómputo de plazos procesales civiles (inhábiles sábados, domingos, festivos, 24 y 31 de diciembre y el mes de agosto salvo actuaciones urgentes; art. 135.5 permite presentar escritos hasta las 15:00 horas del día hábil siguiente al vencimiento).",
      "Arts. 23 y 31 LEC: Intervención preceptiva de abogado y procurador salvo juicios verbales por razón de cuantía ≤ 2.000 € y petición inicial de monitorio.",
      "Art. 249-250 y 404 LEC (tras RDL 6/2023): Juicio ordinario para cuantía > 15.000 € (contestación 20 días hábiles); juicio verbal hasta 15.000 € (contestación 10 días hábiles, art. 438).",
      "Arts. 812-818 LEC: Proceso monitorio para deudas dinerarias, vencidas, exigibles y documentadas (sin límite de cuantía; 20 días hábiles para pagar u oponerse).",
      "Arts. 452, 458 y 479 LEC: Recursos de reposición (5 días hábiles), apelación (20 días hábiles) y casación (20 días hábiles ante TS tras reforma RDL 5/2023).",
      "Arts. 259, 270 y 520 LECrim: Denuncia, querella (con firma de abogado y procurador) y garantías/derechos del detenido o investigado."
    ],
    statutoryDeadlines: [
      "Día de gracia procesal civil (art. 135.5 LEC): hasta las 15:00 horas del día hábil siguiente al vencimiento.",
      "Contestación demanda Juicio Ordinario: 20 días hábiles (art. 404 LEC).",
      "Contestación demanda Juicio Verbal: 10 días hábiles (art. 438 LEC).",
      "Pago u oposición en Monitorio: 20 días hábiles (art. 815 LEC).",
      "Recurso de Reposición: 5 días hábiles (art. 452 LEC).",
      "Recurso de Apelación: 20 días hábiles (art. 458 LEC)."
    ],
    verifiedSummary: "Regula la tramitación y plazos de los procesos civiles (ordinario, verbal, monitorio, ejecución, cautelares y recursos tras el RDL 6/2023) y penales (instrucción, procedimiento abreviado y juicios rápidos)."
  },
  {
    id: "administrativo-licitaciones",
    area: "Derecho Administrativo y Contratación Pública",
    lawName: "Ley 39/2015 (LPACAP), Ley 40/2015 (LRJSP), LJCA (Ley 29/1998) y LCSP (Ley 9/2017)",
    boeId: "BOE-A-2015-10565 / BOE-A-2017-12902",
    keywords: [
      "administrativo", "administracion", "alzada", "reposicion", "contencioso", "silencio",
      "multa", "sancion", "responsabilidad patrimonial", "licitacion", "licitaciones",
      "lcsp", "contrato menor", "pliego", "pcap", "ppt", "deuc", "solvencia",
      "recurso especial", "mesa contratacion", "subsanacion", "ley 39/2015", "ley 40/2015"
    ],
    keyArticles: [
      "Art. 30 Ley 39/2015: En vía administrativa los sábados son inhábiles (agosto sí es hábil en procedimiento administrativo, a diferencia de la vía judicial salvo excepciones).",
      "Art. 24 Ley 39/2015: Silencio administrativo positivo por regla general en procedimientos iniciados a solicitud del interesado, salvo excepciones legales (dominio público, servicio público, urbanismo edificatorio).",
      "Arts. 121-124 Ley 39/2015: Recurso de alzada (obligatorio frente a actos que no agotan la vía administrativa, 1 mes si es expreso) y recurso potestativo de reposición (1 mes si es expreso).",
      "Art. 46 Ley 29/1998 (LJCA): Recurso contencioso-administrativo en 2 meses desde notificación de acto expreso que ponga fin a la vía administrativa.",
      "Art. 32 Ley 40/2015 y art. 67 Ley 39/2015: Responsabilidad patrimonial de la Administración (prescripción al año de producirse el hecho o curación de secuelas).",
      "Art. 118 LCSP (Ley 9/2017): Contratos menores (<40.000 € obras; <15.000 € suministros y servicios, IVA excluido).",
      "Arts. 44-50 LCSP: Recurso especial en materia de contratación (contratos de obras >3M €, servicios/suministros >100.000 €; plazo de 15 días hábiles).",
      "Art. 159 LCSP: Procedimiento abierto simplificado y simplificado abreviado."
    ],
    statutoryDeadlines: [
      "Recurso de Alzada / Reposición administrativo (acto expreso): 1 mes (arts. 122 y 124 Ley 39/2015).",
      "Recurso Contencioso-Administrativo (acto expreso): 2 meses (art. 46 LJCA).",
      "Reclamación responsabilidad patrimonial: 1 año (art. 67 Ley 39/2015).",
      "Recurso especial en materia de contratación (LCSP): 15 días hábiles (art. 50 LCSP)."
    ],
    verifiedSummary: "Cubre el procedimiento administrativo común, cómputo de plazos, silencio, recursos en vía administrativa y contenciosa, responsabilidad patrimonial del Estado y contratación pública conforme a la LCSP."
  },
  {
    id: "laboral-fiscal-datos",
    area: "Derecho Laboral, Tributario y Protección de Datos",
    lawName: "ET (RDL 2/2015), LGT (Ley 58/2003), RGPD (UE 2016/679) y LOPDGDD (LO 3/2018)",
    boeId: "BOE-A-2015-11430 / BOE-A-2003-23186 / BOE-A-2018-16673",
    keywords: [
      "laboral", "despido", "indemnizacion", "trabajador", "estatuto trabajadores", "nomina",
      "salario", "erte", "smac", "papeleta conciliacion", "hacienda", "tributario", "lgt",
      "iva", "irpf", "impuesto sociedades", "recargo", "inspeccion", "datos", "rgpd",
      "lopdgdd", "aepd", "brecha", "consumidor", "abusiva"
    ],
    keyArticles: [
      "Art. 56 ET (RDL 2/2015): Despido improcedente: 33 días de salario por año de servicio con tope de 24 mensualidades (y régimen transitorio para contratos previos al 12/02/2012).",
      "Art. 53 ET: Despido por causas objetivas: 20 días de salario por año con tope de 12 mensualidades y preaviso de 15 días.",
      "Art. 59.1 y 59.3 ET: Prescripción de reclamaciones salariales al año; caducidad de la acción contra el despido o sanciones a los 20 días hábiles (interrumpida por papeleta de conciliación ante SMAC).",
      "Art. 66 LGT (Ley 58/2003): Prescripción tributaria de 4 años para determinar la deuda, exigir el pago y solicitar devoluciones.",
      "Art. 27 LGT (reforma Ley 11/2021): Recargos por declaración extemporánea sin requerimiento previo: 1% + 1% adicional por cada mes completo de retraso hasta los 12 meses; a partir de 12 meses, 15% más intereses de demora.",
      "Arts. 6, 15-22 y 33 RGPD (UE 2016/679) y LOPDGDD (LO 3/2018): Bases de legitimación del tratamiento, derechos ARSOPOL y notificación de brechas de seguridad a la AEPD en 72 horas.",
      "Arts. 82-91 TRLGDCU (RDL 1/2007): Nulidad de pleno derecho de cláusulas abusivas en contratos con consumidores."
    ],
    statutoryDeadlines: [
      "Impugnación de despido o sanción laboral: 20 días hábiles de caducidad (art. 59.3 ET).",
      "Reclamación de salarios / cantidades laborales: 1 año (art. 59.1 ET).",
      "Prescripción general tributaria: 4 años (art. 66 LGT).",
      "Reclamación económico-administrativa: 1 mes (art. 235 LGT).",
      "Notificación brecha de seguridad RGPD ante AEPD: 72 horas (art. 33 RGPD)."
    ],
    verifiedSummary: "Incluye normativa laboral básica y plazos procesales sociales, régimen tributario y recargos de la LGT, protección de datos (RGPD/LOPDGDD) y defensa de consumidores."
  }
];

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function findRelevantLegalContext(query: string): string {
  const normalizedQuery = normalizeText(query);

  const scored = SPANISH_LEGAL_CORPUS.map((entry) => {
    let score = 0;
    for (const kw of entry.keywords) {
      if (normalizedQuery.includes(normalizeText(kw))) {
        score += kw.includes(" ") ? 3 : 2;
      }
    }
    if (normalizedQuery.includes(normalizeText(entry.area))) {
      score += 3;
    }
    return { entry, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  const selected =
    scored.length > 0
      ? scored.slice(0, 3).map((s) => s.entry)
      : SPANISH_LEGAL_CORPUS.slice(0, 5);

  return selected
    .map(
      (item) =>
        `### ${item.area} — ${item.lawName} (${item.boeId})\n` +
        `Resumen: ${item.verifiedSummary}\n` +
        `Artículos clave contrastados:\n${item.keyArticles.map((a) => `- ${a}`).join("\n")}\n` +
        `Plazos legales de referencia:\n${item.statutoryDeadlines.map((d) => `- ${d}`).join("\n")}`
    )
    .join("\n\n");
}
