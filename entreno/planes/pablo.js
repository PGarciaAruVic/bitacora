/* Plan de Pablo · programa vigente de Bitácora PG (ciclo 3), solo la parte de entrenamiento. La app guarda aparte los cambios que hagas en "Editar día". */
window.PLAN = {
 "version": "2026-12-23",
 "perfil": "pablo",
 "nombre": "Pablo",
 "titulo": "Definición y fuerza, 12 semanas",
 "objetivo": "Tu programa por bloques de siempre: push, pull, pierna y torso, con un quinto día opcional de brazos y hombro. Básicos con barra por repeticiones en reserva y accesorios hasta cerca del fallo.",
 "semanasTotal": 12,
 "inicio": "2026-12-06",
 "acento": "verde",
 "estilos": ["winter", "clasico"],
 "variantes": [
  {
   "id": "5d",
   "nombre": "4 días y 1 opcional",
   "dias": [
    "d1",
    "d2",
    "d3",
    "d4",
    "d5"
   ],
   "reparto": "Lunes push, martes pull, jueves pierna, viernes torso y sábado el opcional: así hay un día entre peso muerto y sentadilla."
  }
 ],
 "bloques": [
  {
   "id": "b1",
   "nombre": "Adaptación",
   "desde": 1,
   "hasta": 4,
   "objetivo": "Recuperar la forma con ejercicios nuevos y aprender la técnica con barra.",
   "crece": {
    "basico": 0.04,
    "resto": 0.025
   }
  },
  {
   "id": "b2",
   "nombre": "Fuerza base con barra",
   "desde": 5,
   "hasta": 8,
   "objetivo": "Los básicos con barra pasan a ser el eje (4–5 series de 4–8) con los mismos accesorios.",
   "crece": {
    "basico": 0.015,
    "resto": 0.015
   }
  },
  {
   "id": "b3",
   "nombre": "Intensificación y test",
   "desde": 9,
   "hasta": 12,
   "objetivo": "Fuerza en 2–5 repeticiones en los básicos, récords en los accesorios y test de 1RM.",
   "crece": {
    "basico": 0.015,
    "resto": 0.015
   }
  }
 ],
 "semanas": [
  {
   "rir": "3",
   "aj": 0,
   "nota": "Semana de entrada: todo con 3–5 repeticiones en reserva, nada al fallo. En los ejercicios nuevos, series de aproximación hasta el peso que te deje en ese esfuerzo; la app aprende de lo que registres. Barra: empieza con la barra vacía y sube de 10 en 10 kg mientras la técnica salga limpia. Orden recomendado: lunes push, martes pull, jueves pierna, viernes torso y sábado el opcional, así hay un día entre peso muerto y sentadilla.",
   "cardio": "3 × 20 min en zona 2, 7.000 pasos al día"
  },
  {
   "rir": "2",
   "aj": 0,
   "nota": "Sube a 3 series por ejercicio. Los kilos ya salen de lo que registraste la semana 1. Cardio en bici, elíptica o cinta inclinada (zona 2: puedes hablar en frases), separado de la pierna. Si haces el día 5, mejor en fin de semana.",
   "cardio": "3 × 30 min en zona 2, 8.000 pasos al día"
  },
  {
   "rir": "1–2",
   "aj": 0,
   "nota": "Más carga en todo y aislamientos a 1 repetición del fallo. Primera sesión de intervalos (por ejemplo 8 × 30 s fuertes y 90 s suaves en bici), nunca el día antes de pierna.",
   "cardio": "4 × 30 min en zona 2, 1 sesión de intervalos, 9.000 pasos al día"
  },
  {
   "rir": "0–1",
   "aj": 0,
   "nota": "La semana más dura del bloque. Si el rendimiento baja o el mismo peso te cuesta más, quita primero el día 5.",
   "cardio": "4 × 40 min en zona 2, 1 sesión de intervalos, 10.000 pasos al día"
  },
  {
   "rir": "2",
   "aj": 0,
   "nota": "Los básicos mandan: 4 × 6 con 3 repeticiones en reserva y el peso que calibraste en el bloque 1. En el día de torso, el press banca va primero y a 8 repeticiones.",
   "cardio": "4 × 40 min en zona 2, 1 sesión de intervalos, 10.000 pasos al día"
  },
  {
   "rir": "1–2",
   "aj": 0,
   "nota": "Si algún día cierra el gimnasio, mueve la sesión, pero no pongas peso muerto y sentadilla en días seguidos. El día 5, solo si te sobra tiempo.",
   "cardio": "3 × 30 min en zona 2, 8.000 pasos al día"
  },
  {
   "rir": "1",
   "aj": 0,
   "nota": "5 × 5 de sentadilla y banca con 2 repeticiones en reserva. Prioriza no saltarte los básicos.",
   "cardio": "3 × 30 min en zona 2, 8.000 pasos al día"
  },
  {
   "rir": "3–4",
   "aj": 0,
   "nota": "Descarga: mitad de series con los mismos pesos, lejos del fallo y sin día 5. Si en las semanas anteriores perdiste 2 o más sesiones, haz esta semana como la 7 y no descargues.",
   "descarga": true,
   "cardio": "3 × 30 min en zona 2, 10.000 pasos al día"
  },
  {
   "rir": "1–2",
   "aj": 0,
   "nota": "Serie top pesada en los básicos y series de bajada al −10 %; la app calcula los kilos.",
   "cardio": "4 × 40 min en zona 2, 1 sesión de intervalos, 10.000 pasos al día"
  },
  {
   "rir": "1",
   "aj": 0,
   "nota": "Sube la serie top. La última serie de cada aislamiento, al fallo.",
   "cardio": "4 × 40 min en zona 2, 1 sesión de intervalos, 10.000 pasos al día"
  },
  {
   "rir": "1",
   "aj": 0,
   "nota": "Test: la serie top con 1 repetición en reserva estima tu nuevo 1RM de sentadilla, banca y peso muerto. Sin día 5 ni intervalos esta semana, para llegar fresco.",
   "cardio": "3 × 30 min en zona 2, 10.000 pasos al día"
  },
  {
   "rir": "3–4",
   "aj": 0,
   "nota": "Descarga final: mitad de series lejos del fallo y sin día 5. Si te coincide con un viaje, tómala como descanso activo.",
   "descarga": true,
   "cardio": "12.000 pasos al día"
  }
 ],
 "rutinas": [
  {
   "desde": 1,
   "hasta": 4,
   "dias": {
    "d1": {
     "titulo": "Push",
     "foco": "Pecho, hombro y tríceps",
     "grupo": "push",
     "ejercicios": [
      {
       "id": "b1d1e0",
       "nombre": "Press banca con barra",
       "series": 3,
       "lo": 5,
       "hi": 5,
       "prog": [
        "3x5@5",
        "3x5@6",
        "4x5@6.5",
        "4x5@7"
       ],
       "basico": true,
       "tope": 2.5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b1d1e1",
       "nombre": "Press Mancuerna inclinado",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ]
      },
      {
       "id": "b1d1e2",
       "nombre": "Press militar con mancuernas sentado",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ]
      },
      {
       "id": "b1d1e3",
       "nombre": "Elevaciones laterales en polea",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x15@8",
        "4x12@9",
        "4x12@9.5"
       ]
      },
      {
       "id": "b1d1e4",
       "nombre": "Cruce de poleas",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d1e5",
       "nombre": "Extensión de tríceps sobre la cabeza en polea",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d1e6",
       "nombre": "Tricep en polea Barra Recta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@7",
        "3x12@8",
        "3x12@8.5",
        "3x10@9"
       ]
      },
      {
       "id": "b1d1e7",
       "nombre": "Crunch en Maquina",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      }
     ]
    },
    "d2": {
     "titulo": "Pull",
     "foco": "Espalda y bíceps",
     "grupo": "pull",
     "ejercicios": [
      {
       "id": "b1d2e0",
       "nombre": "Peso muerto convencional",
       "series": 3,
       "lo": 4,
       "hi": 5,
       "prog": [
        "3x5@5",
        "3x5@6",
        "4x4@6.5",
        "4x4@7"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 60
       }
      },
      {
       "id": "b1d2e1",
       "nombre": "Jalón al pecho agarre ancho",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ],
       "calib": {
        "pct": 0.75,
        "ref": "Jalón al pecho Agarre Neutro"
       }
      },
      {
       "id": "b1d2e2",
       "nombre": "Remo T",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x10@6",
        "3x10@7",
        "3x10@8",
        "3x10@8.5"
       ]
      },
      {
       "id": "b1d2e3",
       "nombre": "Remo en polea baja agarre neutro",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Remo Prono"
       }
      },
      {
       "id": "b1d2e4",
       "nombre": "Jalon Supino unilateral",
       "series": 2,
       "lo": 8,
       "hi": 12
      },
      {
       "id": "b1d2e5",
       "nombre": "Hombro Posterior Maquina",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d2e6",
       "nombre": "Curl bayesiano en polea",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d2e7",
       "nombre": "Curl martillo en polea con cuerda",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d2e8",
       "nombre": "Curl femoral tumbado",
       "series": 2,
       "lo": 8,
       "hi": 12
      },
      {
       "id": "b1d2e9",
       "nombre": "Abducción de cadera en máquina",
       "series": 2,
       "lo": 8,
       "hi": 12
      },
      {
       "id": "b1d2e10",
       "nombre": "Gemelo en prensa",
       "series": 3,
       "lo": 8,
       "hi": 12
      }
     ]
    },
    "d3": {
     "titulo": "Legs",
     "foco": "Pierna",
     "grupo": "legs",
     "ejercicios": [
      {
       "id": "b1d3e0",
       "nombre": "Sentadilla libre con barra",
       "series": 3,
       "lo": 5,
       "hi": 5,
       "prog": [
        "3x5@5",
        "3x5@6",
        "4x5@6.5",
        "4x5@7"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b1d3e1",
       "nombre": "Prensa pies juntos",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "3x8@9"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Prensa Pies Abiertos"
       }
      },
      {
       "id": "b1d3e2",
       "nombre": "Extensión de cuádriceps unilateral",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ],
       "calib": {
        "pct": 0.4,
        "ref": "Extensión Cuadricep"
       }
      },
      {
       "id": "b1d3e3",
       "nombre": "Curl femoral sentado",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b1d3e4",
       "nombre": "Curl femoral tumbado",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b1d3e5",
       "nombre": "Gemelo en prensa",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d3e6",
       "nombre": "Gemelo sentado",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      }
     ]
    },
    "d4": {
     "titulo": "Torso",
     "foco": "Push y pull",
     "grupo": "torso",
     "ejercicios": [
      {
       "id": "b1d4e0",
       "nombre": "Press con mancuernas plano",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ],
       "calib": {
        "pct": 1,
        "ref": "Press Mancuerna inclinado"
       }
      },
      {
       "id": "b1d4e1",
       "nombre": "Jalón al pecho Agarre Neutro",
       "series": 2,
       "lo": 8,
       "hi": 12,
       "prog": [
        "2x12@7",
        "3x10@8",
        "3x10@8.5",
        "4x8@9"
       ]
      },
      {
       "id": "b1d4e2",
       "nombre": "Deltoides Laterales",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x15@8",
        "4x12@9",
        "4x12@9.5"
       ]
      },
      {
       "id": "b1d4e3",
       "nombre": "Press francés con barra Z",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d4e4",
       "nombre": "Curl predicador en máquina",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ]
      },
      {
       "id": "b1d4e5",
       "nombre": "Extensión de tríceps en polea con cuerda",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x15@7",
        "3x12@8",
        "3x12@9",
        "3x10@9.5"
       ],
       "calib": {
        "pct": 0.85,
        "ref": "Tricep en Polea Neutro"
       }
      }
     ]
    },
    "d5": {
     "titulo": "Brazos y hombro",
     "foco": "Sesión corta para la semana que te sobre un día",
     "grupo": "opc",
     "ejercicios": [
      {
       "id": "b1d5e0",
       "nombre": "Curl inclinado con mancuernas",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Curl Inclinado"
       }
      },
      {
       "id": "b1d5e1",
       "nombre": "Tricep en polea Barra Recta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ]
      },
      {
       "id": "b1d5e2",
       "nombre": "Elevaciones laterales con mancuernas",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Deltoides Laterales"
       }
      },
      {
       "id": "b1d5e3",
       "nombre": "Deltoides Posteriores en Peck Deck",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ]
      },
      {
       "id": "b1d5e4",
       "nombre": "Pullover en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ]
      },
      {
       "id": "b1d5e5",
       "nombre": "Crunch en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@7",
        "2x12@8",
        "2x12@8.5",
        "2x10@9"
       ]
      }
     ],
     "opcional": true
    }
   }
  },
  {
   "desde": 5,
   "hasta": 8,
   "dias": {
    "d1": {
     "titulo": "Push",
     "foco": "Pecho, hombro y tríceps",
     "grupo": "push",
     "ejercicios": [
      {
       "id": "b2d1e0",
       "nombre": "Press banca con barra",
       "series": 4,
       "lo": 5,
       "hi": 5,
       "prog": [
        "4x6@7",
        "4x5@7.5",
        "5x5@8",
        "2x5@6"
       ],
       "basico": true,
       "tope": 2.5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b2d1e1",
       "nombre": "Press Mancuerna inclinado",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "4x8@9",
        "2x8@6"
       ]
      },
      {
       "id": "b2d1e2",
       "nombre": "Press militar con mancuernas sentado",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "4x8@9",
        "2x8@6"
       ]
      },
      {
       "id": "b2d1e3",
       "nombre": "Elevaciones laterales en polea",
       "series": 4,
       "lo": 12,
       "hi": 15,
       "prog": [
        "4x15@8.5",
        "4x12@9",
        "4x12@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d1e4",
       "nombre": "Cruce de poleas",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d1e5",
       "nombre": "Extensión de tríceps sobre la cabeza en polea",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d1e6",
       "nombre": "Crunch en Maquina",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d2": {
     "titulo": "Pull",
     "foco": "Espalda y bíceps",
     "grupo": "pull",
     "ejercicios": [
      {
       "id": "b2d2e0",
       "nombre": "Peso muerto convencional",
       "series": 3,
       "lo": 4,
       "hi": 5,
       "prog": [
        "3x5@7",
        "3x5@7.5",
        "4x4@8",
        "2x4@6"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 60
       }
      },
      {
       "id": "b2d2e1",
       "nombre": "Jalón al pecho agarre ancho",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "4x8@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.75,
        "ref": "Jalón al pecho Agarre Neutro"
       }
      },
      {
       "id": "b2d2e2",
       "nombre": "Remo Dorian",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "3x8@9",
        "2x8@6"
       ]
      },
      {
       "id": "b2d2e3",
       "nombre": "Remo en polea baja agarre neutro",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "4x8@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Remo Prono"
       }
      },
      {
       "id": "b2d2e4",
       "nombre": "Hombro Posterior Maquina",
       "series": 3,
       "lo": 12,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d2e5",
       "nombre": "Curl bayesiano en polea",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d2e6",
       "nombre": "Curl martillo en polea con cuerda",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d3": {
     "titulo": "Legs",
     "foco": "Pierna",
     "grupo": "legs",
     "ejercicios": [
      {
       "id": "b2d3e0",
       "nombre": "Sentadilla libre con barra",
       "series": 4,
       "lo": 5,
       "hi": 5,
       "prog": [
        "4x6@7",
        "4x5@7.5",
        "5x5@8",
        "2x5@6"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b2d3e1",
       "nombre": "Prensa pies juntos",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "3x8@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Prensa Pies Abiertos"
       }
      },
      {
       "id": "b2d3e2",
       "nombre": "Extensión de cuádriceps unilateral",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.4,
        "ref": "Extensión Cuadricep"
       }
      },
      {
       "id": "b2d3e3",
       "nombre": "Curl femoral sentado",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b2d3e4",
       "nombre": "Curl femoral tumbado",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b2d3e5",
       "nombre": "Gemelo en prensa",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d3e6",
       "nombre": "Gemelo sentado",
       "series": 3,
       "lo": 12,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d4": {
     "titulo": "Torso",
     "foco": "Push y pull",
     "grupo": "torso",
     "ejercicios": [
      {
       "id": "b2d4e0",
       "nombre": "Press banca con barra",
       "series": 3,
       "lo": 8,
       "hi": 8,
       "prog": [
        "3x8@7",
        "3x8@7.5",
        "4x8@8",
        "2x8@6"
       ],
       "basico": true,
       "tope": 2.5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b2d4e1",
       "nombre": "Jalón al pecho Agarre Neutro",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x10@8",
        "3x8@8.5",
        "4x8@9",
        "2x8@6"
       ]
      },
      {
       "id": "b2d4e2",
       "nombre": "Deltoides Laterales",
       "series": 4,
       "lo": 12,
       "hi": 15,
       "prog": [
        "4x15@8.5",
        "4x12@9",
        "4x12@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d4e3",
       "nombre": "Press francés con barra Z",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d4e4",
       "nombre": "Curl predicador en máquina",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b2d4e5",
       "nombre": "Extensión de tríceps en polea con cuerda",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@8.5",
        "3x12@9",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.85,
        "ref": "Tricep en Polea Neutro"
       }
      }
     ]
    },
    "d5": {
     "titulo": "Brazos y hombro",
     "foco": "Sesión corta para la semana que te sobre un día",
     "grupo": "opc",
     "ejercicios": [
      {
       "id": "b2d5e0",
       "nombre": "Curl inclinado con mancuernas",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Curl Inclinado"
       }
      },
      {
       "id": "b2d5e1",
       "nombre": "Tricep en polea Barra Recta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b2d5e2",
       "nombre": "Elevaciones laterales con mancuernas",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Deltoides Laterales"
       }
      },
      {
       "id": "b2d5e3",
       "nombre": "Deltoides Posteriores en Peck Deck",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b2d5e4",
       "nombre": "Pullover en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b2d5e5",
       "nombre": "Crunch en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8",
        "2x12@8.5",
        "2x10@9",
        "2x12@6"
       ]
      }
     ],
     "opcional": true
    }
   }
  },
  {
   "desde": 9,
   "hasta": 12,
   "dias": {
    "d1": {
     "titulo": "Push",
     "foco": "Pecho, hombro y tríceps",
     "grupo": "push",
     "ejercicios": [
      {
       "id": "b3d1e0",
       "nombre": "Press banca con barra",
       "series": 1,
       "lo": 5,
       "hi": 5,
       "prog": [
        "1x5@8 + 3x5@-10%",
        "1x4@8.5 + 3x4@-10%",
        "1x3@9 + 2x5@-15%",
        "2x5@6"
       ],
       "basico": true,
       "tope": 2.5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b3d1e1",
       "nombre": "Press Mancuerna inclinado",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ]
      },
      {
       "id": "b3d1e2",
       "nombre": "Press militar con mancuernas sentado",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ]
      },
      {
       "id": "b3d1e3",
       "nombre": "Elevaciones laterales en polea",
       "series": 4,
       "lo": 12,
       "hi": 15,
       "prog": [
        "4x12@9",
        "4x10@9.5",
        "4x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d1e4",
       "nombre": "Cruce de poleas",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d1e5",
       "nombre": "Extensión de tríceps sobre la cabeza en polea",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d1e6",
       "nombre": "Crunch en Maquina",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d2": {
     "titulo": "Pull",
     "foco": "Espalda y bíceps",
     "grupo": "pull",
     "ejercicios": [
      {
       "id": "b3d2e0",
       "nombre": "Peso muerto convencional",
       "series": 1,
       "lo": 4,
       "hi": 5,
       "prog": [
        "1x4@8 + 2x4@-10%",
        "1x3@8.5 + 2x3@-10%",
        "1x2@9 + 1x5@-15%",
        "2x3@6"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 60
       }
      },
      {
       "id": "b3d2e1",
       "nombre": "Jalón al pecho agarre ancho",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.75,
        "ref": "Jalón al pecho Agarre Neutro"
       }
      },
      {
       "id": "b3d2e2",
       "nombre": "Remo Dorian",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x8@9",
        "3x6@9",
        "2x8@6"
       ]
      },
      {
       "id": "b3d2e3",
       "nombre": "Remo en polea baja agarre neutro",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Remo Prono"
       }
      },
      {
       "id": "b3d2e4",
       "nombre": "Hombro Posterior Maquina",
       "series": 3,
       "lo": 12,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d2e5",
       "nombre": "Curl bayesiano en polea",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d2e6",
       "nombre": "Curl martillo en polea con cuerda",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d3": {
     "titulo": "Legs",
     "foco": "Pierna",
     "grupo": "legs",
     "ejercicios": [
      {
       "id": "b3d3e0",
       "nombre": "Sentadilla libre con barra",
       "series": 1,
       "lo": 5,
       "hi": 5,
       "prog": [
        "1x5@8 + 3x5@-10%",
        "1x4@8.5 + 3x4@-10%",
        "1x3@9 + 2x5@-15%",
        "2x5@6"
       ],
       "basico": true,
       "tope": 5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b3d3e1",
       "nombre": "Prensa pies juntos",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Prensa Pies Abiertos"
       }
      },
      {
       "id": "b3d3e2",
       "nombre": "Extensión de cuádriceps unilateral",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.4,
        "ref": "Extensión Cuadricep"
       }
      },
      {
       "id": "b3d3e3",
       "nombre": "Curl femoral sentado",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.8,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b3d3e4",
       "nombre": "Curl femoral tumbado",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.7,
        "ref": "Curl Femoral Acostado o Sentado seria mejor"
       }
      },
      {
       "id": "b3d3e5",
       "nombre": "Gemelo en prensa",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d3e6",
       "nombre": "Gemelo sentado",
       "series": 3,
       "lo": 12,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      }
     ]
    },
    "d4": {
     "titulo": "Torso",
     "foco": "Push y pull",
     "grupo": "torso",
     "ejercicios": [
      {
       "id": "b3d4e0",
       "nombre": "Press banca con barra",
       "series": 4,
       "lo": 8,
       "hi": 8,
       "prog": [
        "4x6@7.5",
        "4x6@8",
        "3x6@8",
        "2x6@6"
       ],
       "basico": true,
       "tope": 2.5,
       "calib": {
        "kg": 40
       }
      },
      {
       "id": "b3d4e1",
       "nombre": "Jalón al pecho Agarre Neutro",
       "series": 3,
       "lo": 8,
       "hi": 12,
       "prog": [
        "3x8@8.5",
        "3x6@9",
        "3x6@9",
        "2x8@6"
       ]
      },
      {
       "id": "b3d4e2",
       "nombre": "Deltoides Laterales",
       "series": 4,
       "lo": 12,
       "hi": 15,
       "prog": [
        "4x12@9",
        "4x10@9.5",
        "4x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d4e3",
       "nombre": "Press francés con barra Z",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d4e4",
       "nombre": "Curl predicador en máquina",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ]
      },
      {
       "id": "b3d4e5",
       "nombre": "Extensión de tríceps en polea con cuerda",
       "series": 3,
       "lo": 10,
       "hi": 15,
       "prog": [
        "3x12@9",
        "3x10@9.5",
        "3x10@9.5",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.85,
        "ref": "Tricep en Polea Neutro"
       }
      }
     ]
    },
    "d5": {
     "titulo": "Brazos y hombro",
     "foco": "Sesión corta para la semana que te sobre un día",
     "grupo": "opc",
     "ejercicios": [
      {
       "id": "b3d5e0",
       "nombre": "Curl inclinado con mancuernas",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Curl Inclinado"
       }
      },
      {
       "id": "b3d5e1",
       "nombre": "Tricep en polea Barra Recta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b3d5e2",
       "nombre": "Elevaciones laterales con mancuernas",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ],
       "calib": {
        "pct": 0.9,
        "ref": "Deltoides Laterales"
       }
      },
      {
       "id": "b3d5e3",
       "nombre": "Deltoides Posteriores en Peck Deck",
       "series": 2,
       "lo": 12,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b3d5e4",
       "nombre": "Pullover en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ]
      },
      {
       "id": "b3d5e5",
       "nombre": "Crunch en polea alta",
       "series": 2,
       "lo": 10,
       "hi": 15,
       "prog": [
        "2x12@8.5",
        "2x10@9",
        "2x10@9",
        "2x12@6"
       ]
      }
     ],
     "opcional": true
    }
   }
  }
 ],
 "porque": [
  "Bloque 1 de adaptación con ejercicios nuevos y subida rápida: la S1 va con 3–5 repeticiones en reserva y el volumen sube de 68 a 104 series semanales en 4 semanas, más 12 si haces el día 5 opcional. La fuerza se conserva unas 3 semanas sin entrenar y se recupera rápido al volver (McMaster 2013, Ogasawara 2011).",
  "Todo se carga por repeticiones en reserva (RIR): en los ejercicios nuevos la primera semana calibra el peso y desde la segunda la app te da los kilos con lo que registraste. Donde tenías un ejercicio parecido, el peso de partida sale de él, rebajado por la pausa. La previsión cuenta con una mejora del 1RM estimado de +4 %/sem en los básicos y +2,5 %/sem en el resto durante la adaptación, y +1,5 % después; si rindes menos, los kilos se corrigen solos con lo que registres.",
  "Sentadilla, press banca y peso muerto con barra entran ya en el bloque 1, con poco peso y 3–5 repeticiones en reserva, para aprender la técnica; su 1RM estimado alimenta el bloque 2. Se calibran desde 40–60 kg porque el 1RM en Smith no equivale al de barra libre (Cotterman 2005).",
  "El cardio sube poco a poco: de 3 × 20 a 4 × 40 min en zona 2, una sesión de intervalos desde la S3 y de 7.000 a 10.000 pasos al día. Combinado con la fuerza no frena la hipertrofia ni la fuerza máxima, aunque algo la potencia si va en la misma sesión (Schumann 2022): bici, elíptica o cinta inclinada, separado de la pierna.",
  "Push / pull / pierna + torso: pecho, espalda, hombro y brazos se entrenan 2 veces por semana (su día y el de torso) y la pierna 1 día, más el peso muerto del día de pull. La banca va 2 veces porque para fuerza ayuda la frecuencia y practicar el gesto (Pelland 2024).",
  "Los básicos con barra van los primeros de su día y se cargan hasta el rango alto de intensidad en el bloque 3: es lo que más mejora la fuerza máxima (ACSM 2026, Schoenfeld 2017); la hipertrofia sale en un rango amplio de cargas, que es donde se quedan los accesorios.",
  "Básicos entre RIR 5 y RIR 1 y accesorios hasta RIR 0–1 al final de cada bloque: acercarse al fallo favorece la hipertrofia pero apenas cambia la fuerza (Robinson 2024). El fallo se reserva para los aislamientos, que fatigan poco.",
  "Descargas en S8 y S12, dentro de la horquilla habitual de 4–8 semanas en fuerza y físico (Bell 2023, Rogerson 2024).",
  "Reparto con prioridad al torso: pecho, espalda, hombro y brazos llevan unas 3/4 partes de las series; la pierna se queda en ~10 series fraccionadas por grupo en la semana más dura (principal = 1, secundario = 0,5), suficiente para mantener y algo más mientras defines. Ningún músculo pasa de ~11 por sesión (Remmert).",
  "Una sola bisagra por sesión: el peso muerto va en el día de pull, con jalón y remos que no cargan la zona lumbar, y el día de pierna no repite bisagra. Con lunes push, martes pull y jueves pierna hay un día de descanso entre peso muerto y sentadilla.",
  "Día 5 opcional de brazos y hombro (12 series): para cuando llegues recuperado. Es lo primero que se quita si el rendimiento baja, y no se hace en descargas ni en la semana del test.",
  "Tope de subida en los básicos: la app no te propone más de +5 kg por semana en sentadilla y peso muerto ni +2,5 kg en banca, aunque el esfuerzo lo permita. La fuerza puede subir más rápido de lo que se adaptan los tendones.",
  "Ejercicios con el músculo estirado: extensión de tríceps sobre la cabeza y press francés (más hipertrofia que en polea alta, Maeo 2023), curl femoral sentado además del tumbado (Maeo 2021) y gemelo con rodilla extendida y flexionada (Kinoshita 2023)."
 ],
 "medidas": [
  "cintura",
  "pecho",
  "hombros",
  "brazo",
  "muslo",
  "gemelo"
 ],
 "fuentes": [
  {
   "t": "Schumann et al. 2022 · Compatibilidad de cardio y fuerza: hipertrofia y fuerza (Sports Med)",
   "u": "https://pubmed.ncbi.nlm.nih.gov/34757594/"
  },
  {
   "t": "ACSM 2026 · Position Stand: prescripción del entrenamiento de fuerza (MSSE 58:851)",
   "u": "https://experts.mcmaster.ca/scholarly-works/3873753"
  },
  {
   "t": "Pelland et al. 2024 · Dosis-respuesta de volumen y frecuencia (meta-regresiones)",
   "u": "https://sportrxiv.org/index.php/server/preprint/view/460"
  },
  {
   "t": "Remmert et al. · Volumen por sesión (techo ~11 series fraccionadas para hipertrofia)",
   "u": "https://sportrxiv.org/index.php/server/preprint/view/537"
  },
  {
   "t": "Robinson et al. 2024 · Proximidad al fallo, fuerza e hipertrofia (Sports Med)",
   "u": "https://rke.abertay.ac.uk/en/publications/exploring-the-dose-response-relationship-between-estimated-resist/"
  },
  {
   "t": "Zourdos et al. 2016 · Escala RPE basada en repeticiones en reserva",
   "u": "https://openrepository.aut.ac.nz/items/efef3b25-6701-4fb5-bb82-55fcd2a26027"
  },
  {
   "t": "Helms et al. 2016 · Aplicación de la escala RIR-RPE",
   "u": "https://core.ac.uk/download/85256189.pdf"
  },
  {
   "t": "Schoenfeld et al. 2017 · Cargas bajas vs altas: fuerza e hipertrofia",
   "u": "https://pubmed.ncbi.nlm.nih.gov/28834797/"
  },
  {
   "t": "Moesgaard et al. 2022 · Periodización, fuerza e hipertrofia (Sports Med)",
   "u": "https://pubmed.ncbi.nlm.nih.gov/35044672/"
  },
  {
   "t": "Bell et al. 2023 · Consenso Delphi sobre descargas",
   "u": "https://shura.shu.ac.uk/32417/1/s40798-023-00633-0.pdf"
  },
  {
   "t": "Rogerson et al. 2024 · Prácticas de descarga en deportes de fuerza y físico",
   "u": "https://shura.shu.ac.uk/33446/1/s40798-024-00691-y.pdf"
  },
  {
   "t": "Cotterman et al. 2005 · Smith frente a peso libre en sentadilla y banca",
   "u": "https://pubmed.ncbi.nlm.nih.gov/15705030/"
  },
  {
   "t": "Maeo et al. 2023 · Extensión de tríceps por encima de la cabeza vs polea",
   "u": "https://sci-sport.com/en/triceps-hypertrophy-impact-of-arm-position/"
  },
  {
   "t": "Kinoshita et al. 2023 · Gemelo de pie vs sentado (cita Maeo 2021 sobre el curl femoral sentado)",
   "u": "https://www.frontiersin.org/articles/10.3389/fphys.2023.1272106/full"
  },
  {
   "t": "McMaster et al. 2013 · La fuerza se mantiene hasta ~3 semanas sin entrenar",
   "u": "https://pubmed.ncbi.nlm.nih.gov/23529287/"
  },
  {
   "t": "Ogasawara et al. 2011 · 3 semanas de pausa no frenan las adaptaciones",
   "u": "https://pubmed.ncbi.nlm.nih.gov/21771261/"
  }
 ]
};
