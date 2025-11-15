# pip install reportlab
from reportlab.pdfgen import canvas

c = canvas.Canvas("test.pdf")
for i in range(1, 4):
    c.drawString(100, 750, f"This is page {i} with some dummy regulation text.")
    c.showPage()
c.save()
