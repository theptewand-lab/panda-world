# สร้างแบบฟอร์มคำถาม Excel: python3 dev/template.py
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
F="TH Sarabun PSK"; wb=Workbook(); w=wb.active; w.title="คำถาม"; N=102
H=["คำถาม","ก","ข","ค","ง","เฉลย","เวลา (วินาที)","คำอธิบายเฉลย","ตรวจ"]; W=[52,24,24,24,24,9,13,44,20]
side=Side(style="thin",color="CDB9DC"); box=Border(left=side,right=side,top=side,bottom=side); fill=lambda c:PatternFill("solid",fgColor=c)
for i,(h,x) in enumerate(zip(H,W)):
    c=w.cell(1,i+1,h); c.font=Font(name=F,size=16,bold=True,color="FFFFFF"); c.fill=fill("47285C"); c.alignment=Alignment(horizontal="center",vertical="center",wrap_text=True); c.border=box; w.column_dimensions["ABCDEFGHI"[i]].width=x
w.row_dimensions[1].height=30
EX=[("(ตัวอย่าง) She ___ to school every day.","go","goes","going","gone","ข",20,"ประธานเอกพจน์ + V เติม s/es"),("(ตัวอย่าง) “Tiny” means very small.","True","False",None,None,"ก",15,"ข้อถูกผิดใส่แค่สองตัวเลือก")]
for r in range(2,N+1):
    for c in range(1,10):
        x=w.cell(r,c); x.font=Font(name=F,size=16,color="8A7A95" if r<4 else ("666666" if c==9 else "000000"),italic=r<4); x.border=box; x.alignment=Alignment(vertical="center",wrap_text=True,horizontal="center" if c in(6,7,9) else "left")
        x.fill=fill("F3EDF7" if r<4 or c==9 else "FFF9E0" if c in(1,2,3,6) else "FFFFFF")
        if c<6 or c==8: x.number_format="@"
    if r<4:
        for c,v in enumerate(EX[r-2]): w.cell(r,c+1).value=v
        w.cell(r,9).value="ตัวอย่าง ระบบข้ามให้"
    else: w.cell(r,9).value=f'=IF(COUNTA(A{r}:F{r})=0,"",IF(A{r}="","ยังไม่มีคำถาม",IF(OR(B{r}="",C{r}=""),"ใส่ ก และ ข ก่อน",IF(F{r}="","ยังไม่มีเฉลย",IF(INDEX(B{r}:E{r},MATCH(F{r},{{"ก","ข","ค","ง"}},0))="","เฉลยไม่มีตัวเลือก","พร้อม")))))'
d=DataValidation(type="list",formula1='"ก,ข,ค,ง"',allow_blank=True,showErrorMessage=True,errorTitle="เฉลย",error="เลือก ก ข ค หรือ ง"); w.add_data_validation(d); d.add(f"F2:F{N}")
t=DataValidation(type="whole",operator="between",formula1="5",formula2="180",allow_blank=True,showErrorMessage=True,errorTitle="เวลา",error="ใส่ 5 ถึง 180 วินาที หรือเว้นว่าง (ระบบใช้ 20)"); w.add_data_validation(t); t.add(f"G2:G{N}")
w.conditional_formatting.add(f"I4:I{N}",FormulaRule(formula=['I4="พร้อม"'],font=Font(color="1B8A5F",bold=True))); w.conditional_formatting.add(f"I4:I{N}",FormulaRule(formula=['AND(I4<>"",I4<>"พร้อม")'],font=Font(color="C2204F",bold=True)))
w.freeze_panes="B2"; w.sheet_view.zoomScale=100; w.page_setup.orientation="landscape"; w.page_setup.fitToWidth=1; w.page_setup.fitToHeight=0; w.sheet_properties.pageSetUpPr.fitToPage=True; w.print_title_rows="1:1"
g=wb.create_sheet("วิธีใช้"); g.column_dimensions["A"].width=6; g.column_dimensions["B"].width=95; g.sheet_view.showGridLines=False
L=[("","วิธีใช้แบบฟอร์มคำถาม Teacher Athens the Panda World"),(1,"พิมพ์คำถามในแผ่น “คำถาม” ตั้งแต่แถวที่ 4 ใส่ได้ถึงแถวที่ 102 (99 ข้อ)"),(2,"ช่องสีเหลืองคือช่องที่ต้องใส่: คำถาม, ตัวเลือก ก, ข และเฉลย ช่องสีขาวเว้นว่างได้"),(3,"เฉลยเลือกจากรายการ ก ข ค ง ส่วนเวลาถ้าเว้นว่าง ระบบใช้ 20 วินาที"),(4,"ดูช่อง “ตรวจ” ให้ขึ้นว่า พร้อม ทุกข้อ"),(5,"คลิกในตาราง กด Ctrl+A (Mac: Cmd+A) แล้ว Ctrl+C (Mac: Cmd+C)"),(6,"ในหน้าครูของเกม กด “วางจาก Excel หรือ Word” แล้ววางในช่อง กด “เพิ่มคำถาม”"),("","ไม่ต้องลบหัวตารางและแถวตัวอย่าง ระบบข้ามให้เอง รูปภาพใส่เพิ่มได้ในหน้าแก้คำถาม")]
for i,(a,b) in enumerate(L,1):
    for c,v in ((1,a),(2,b)): x=g.cell(i,c,v or None); x.font=Font(name=F,size=20 if i==1 else 16,bold=i==1 or c==1,color="47285C"); x.alignment=Alignment(vertical="center",wrap_text=True,horizontal="center" if c==1 else "left")
    g.row_dimensions[i].height=36 if i==1 else 28
wb.save("public/template.xlsx")
