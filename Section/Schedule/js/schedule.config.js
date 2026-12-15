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
          "images": [
            "assets/img/kemeja.jpg"
          ]
        },
        {
          "match": "Bebas Sopan",
          "bg": "#a9c9a4",
          "color": "#1f3d1b",
          "images": [
            "assets/img/bebas.jpg",
            "assets/img/bebas2.jpg"
          ]
        },
        {
          "match": "Kaos",
          "bg": "#8a9bb0",
          "color": "#ffffff",
          "images": [
            {
              "src": "assets/img/usams.jpg",
              "caption": "USAMS T-Shirt"
            },
            {
              "src": "assets/img/polo.jpg",
              "caption": "Joyroom Polo-Shirt"
            }
          ],
          "caption": "Kaos USAMS / Polo JOYROOM"
        },
        {
          "match": "Batik",
          "bg": "#e58150",
          "color": "#ffffff",
          "images": [
            {
              "src": "assets/img/sasirangan.png",
              "caption": "Sasirangan"
            },
            {
              "src": "assets/img/all-t-shirt-preview.jpg",
              "caption": "Batik"
            }
          ]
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
