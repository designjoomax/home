/* Joomax Schedule - pengaturan. Dibuat oleh demo.html. Timpa file ini di js/schedule.config.js */
window.SCHEDULE_CONFIG = {
  "sections": [
    {
      "type": "table",
      "label": "Jadwal",
      "title": "Pakaian",
      "column": "Pakaian",
      "defaultStyle": {
        "bg": "#e5e7eb",
        "color": "#333333"
      },
      "rules": [
        {
          "match": "PDH",
          "bg": "#51677d",
          "color": "#ffffff",
          "image": "assets/img/kemeja.jpg"
        },
        {
          "match": "Bebas Sopan",
          "bg": "#a9c9a4",
          "color": "#1f3d1b",
          "image": "assets/img/bebas.jpg"
        },
        {
          "match": "Kaos",
          "bg": "#8a9bb0",
          "color": "#ffffff",
          "image": "assets/img/usams.jpg"
        },
        {
          "match": "Batik",
          "bg": "#e58150",
          "color": "#ffffff",
          "image": "assets/img/all-t-shirt-preview.jpg"
        }
      ]
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Sampah",
      "column": "Piket Sampah",
      "style": {
        "bg": "#51677d",
        "color": "#ffffff"
      },
      "people": {}
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Toilet lt.2",
      "column": "Piket Toilet Lt. 2",
      "style": {
        "bg": "#e58150",
        "color": "#ffffff"
      },
      "people": {}
    },
    {
      "type": "duty",
      "label": "Piket",
      "title": "Toilet lt.3",
      "column": "Piket Toilet Lt. 3",
      "style": {
        "bg": "linear-gradient(90deg,#ffd9dc,#ffa9ad)",
        "color": "#ff1744"
      },
      "people": {}
    }
  ]
};
