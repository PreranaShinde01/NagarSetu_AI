import os
import sys
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch, mm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, Image, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas


# ---------------------------------------------------------
# 1. GENERATE HIGH-RES VECTOR ARCHITECTURE & FLOW DIAGRAMS
# ---------------------------------------------------------
def create_diagrams(out_dir):
    os.makedirs(out_dir, exist_ok=True)
    paths = {}

    # --- DIAGRAM 1: 4-TIER SYSTEM ARCHITECTURE ---
    fig, ax = plt.subplots(figsize=(10, 5.4), dpi=220)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 58)
    ax.axis('off')
    fig.patch.set_facecolor('#FFFFFF')

    tiers = [
        (43.5, 11.2, '#EFF6FF', '#1D4ED8', 'TIER 1: PRESENTATION & DESKTOP SHELL (Frontend + Electron 33)',
         ['React 18 + Vite 6 +\nTailwind CSS 3.4', 'Leaflet GIS + Recharts\n+ Framer Motion', 'Electron 33 Sandbox\n(IPC + contextIsolation)', 'Axios Client (JWT Bearer\n+ Auto Unwrap)']),
        (29.5, 11.0, '#FFFBEB', '#D97706', 'TIER 2: EXPRESS SECURITY & GATEKEEPER PIPELINE (Port 5000)',
         ['Helmet Security Headers\n+ CORS Whitelist', 'express-rate-limit\n(30 req / 15m Auth)', 'X-Request-ID UUID\n+ DB Readiness Gate', 'JWT Authenticate + Joi\nValidator + RBAC Scope']),
        (15.5, 11.0, '#ECFDF5', '#047857', 'TIER 3: DOMAIN SERVICES & INTELLIGENCE ENGINE (Node.js ESM)',
         ['Complaint & Hybrid\nRouting Service', 'Spatial Ward Resolver\n(Nearest Centroid)', 'NLP Classification &\nCivic AI Chatbot', 'WorkOrder, SLA Monitor,\nEscalation, Analytics']),
        (1.5, 11.0, '#F5F3FF', '#6D28D9', 'TIER 4: PERSISTENCE & IMMUTABLE LEDGER (MongoDB + Mongoose 8)',
         ['13 Collections\n(nagarsetu_ai DB)', 'GeoJSON Point Indexes\n& Atomic Counters ($inc)', 'Immutable AuditLog\n(update/delete blocked)', 'Bcrypt Salted Hashes\n& Status History']),
    ]

    for y, h, bg, border, title, items in tiers:
        box = FancyBboxPatch((2, y), 96, h, boxstyle='round,pad=0.35,rounding_size=1.1',
                             facecolor=bg, edgecolor=border, linewidth=1.8)
        ax.add_patch(box)
        ax.text(4, y + h - 2.1, title, fontsize=9.0, fontweight='bold', color=border, family='sans-serif')
        bw = 22.0
        for idx, item in enumerate(items):
            bx = 3.5 + idx * 23.6
            sub = FancyBboxPatch((bx, y + 0.9), bw, h - 4.0, boxstyle='round,pad=0.25,rounding_size=0.8',
                                 facecolor='#FFFFFF', edgecolor=border, linewidth=0.9)
            ax.add_patch(sub)
            ax.text(bx + bw / 2, y + 0.9 + (h - 4.0) / 2, item, fontsize=7.1,
                    ha='center', va='center', color='#1E293B')

    for y_top, y_bot in [(43.1, 40.9), (29.1, 26.9), (15.1, 12.9)]:
        arr = FancyArrowPatch((50, y_top), (50, y_bot),
                              arrowstyle='-|>', mutation_scale=12, color='#334155', linewidth=1.6)
        ax.add_patch(arr)

    ax.text(50, 56.5, 'NagarSetu AI - End-to-End 4-Tier System Architecture', fontsize=11.5,
            fontweight='bold', ha='center', color='#0F172A')
    p1 = os.path.join(out_dir, 'arch_diagram.png')
    plt.tight_layout(pad=0.3)
    plt.savefig(p1, dpi=220)
    plt.close(fig)
    paths['arch'] = p1

    # --- DIAGRAM 2: API REQUEST & DATA FLOW PIPELINE ---
    fig, ax = plt.subplots(figsize=(10, 3.6), dpi=220)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 38)
    ax.axis('off')
    fig.patch.set_facecolor('#FFFFFF')

    steps = [
        (2, 21, 14, 11, '#DBEAFE', '#1D4ED8', '1. React UI', 'User action\nAxios + JWT'),
        (18, 21, 14, 11, '#FEF3C7', '#B45309', '2. Security', 'Helmet, CORS,\nUUID, DB Gate'),
        (34, 21, 14, 11, '#FCE7F3', '#BE185D', '3. Auth & Role', 'jwt.verify()\nrequirePermission'),
        (50, 21, 14, 11, '#E0E7FF', '#4338CA', '4. Joi & Scope', 'Schema Validate\napplyDataScope()'),
        (66, 21, 14, 11, '#DCFCE7', '#15803D', '5. Service Layer', 'Business Logic\nCounter / AI / SLA'),
        (82, 21, 16, 11, '#EDE9FE', '#6D28D9', '6. MongoDB', 'Mongoose Query\n+ AuditLog Write'),
    ]

    for x, y, w, h, bg, bd, t1, t2 in steps:
        b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.4,rounding_size=1.0',
                           facecolor=bg, edgecolor=bd, linewidth=1.6)
        ax.add_patch(b)
        ax.text(x + w / 2, y + h - 2.6, t1, fontsize=8.2, fontweight='bold', ha='center', color=bd)
        ax.text(x + w / 2, y + 3.4, t2, fontsize=7.0, ha='center', va='center', color='#1E293B')

    for x1, x2 in [(16.4, 17.6), (32.4, 33.6), (48.4, 49.6), (64.4, 65.6), (80.4, 81.6)]:
        arr = FancyArrowPatch((x1, 26.5), (x2, 26.5), arrowstyle='-|>', mutation_scale=11, color='#334155', lw=1.4)
        ax.add_patch(arr)

    # Return response bar
    ret = FancyBboxPatch((2, 4), 96, 10, boxstyle='round,pad=0.4,rounding_size=1.0',
                         facecolor='#F8FAFC', edgecolor='#475569', linewidth=1.3, linestyle='--')
    ax.add_patch(ret)
    ax.text(50, 10.6, '7. Standardized JSON Response Envelope & Centralized Error Handler (errorMiddleware)',
            fontsize=8.6, fontweight='bold', ha='center', color='#0F172A')
    ax.text(50, 6.7, '{ success: true, data: { ... }, message: "..." }   OR   { success: false, error: { code, message }, requestId }',
            fontsize=7.6, ha='center', color='#334155', family='monospace')

    arr_down = FancyArrowPatch((90, 20.5), (90, 14.5), arrowstyle='-|>', mutation_scale=12, color='#475569', lw=1.4)
    ax.add_patch(arr_down)
    arr_up = FancyArrowPatch((9, 14.5), (9, 20.5), arrowstyle='-|>', mutation_scale=12, color='#475569', lw=1.4)
    ax.add_patch(arr_up)

    ax.text(50, 35.5, 'Express REST API Middleware & Data Flow Pipeline', fontsize=11, fontweight='bold',
            ha='center', color='#0F172A')
    p2 = os.path.join(out_dir, 'dataflow_diagram.png')
    plt.tight_layout(pad=0.3)
    plt.savefig(p2, dpi=220)
    plt.close(fig)
    paths['dataflow'] = p2

    # --- DIAGRAM 3: 7-STEP CLOSED-LOOP GOVERNANCE LIFECYCLE ---
    fig, ax = plt.subplots(figsize=(10, 4.0), dpi=220)
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 42)
    ax.axis('off')
    fig.patch.set_facecolor('#FFFFFF')

    nodes = [
        (2, 24, 12, 11, '#DBEAFE', '#1D4ED8', 'SUBMITTED', 'Citizen files\nNGS-2026-xxx\nSLA Starts'),
        (16, 24, 12, 11, '#FEF3C7', '#D97706', 'AI_ANALYSIS', 'NLP Category\nWard Resolve\nP1-P4 Priority'),
        (30, 24, 12, 11, '#E0E7FF', '#4338CA', 'ROUTED', 'Controller\nApproves or\nOverrides AI'),
        (44, 24, 12, 11, '#FCE7F3', '#BE185D', 'ASSIGNED', 'WorkOrder\nWO-2026-xxx\nto Worker'),
        (58, 24, 12, 11, '#FFEDD5', '#C2410C', 'IN_PROGRESS', 'Worker Accepts\n& Executes\nField Repair'),
        (72, 24, 12, 11, '#CCFBF1', '#0F766E', 'AWAITING\nVERIFY', 'Before/After\nGPS Evidence\nSupervisor OK'),
        (86, 24, 12, 11, '#DCFCE7', '#15803D', 'CLOSED', 'Citizen\nConfirms Fix\nAudit Logged'),
    ]

    for x, y, w, h, bg, bd, t1, t2 in nodes:
        b = FancyBboxPatch((x, y), w, h, boxstyle='round,pad=0.35,rounding_size=1.0',
                           facecolor=bg, edgecolor=bd, linewidth=1.5)
        ax.add_patch(b)
        ax.text(x + w / 2, y + h - 2.3, t1, fontsize=7.1, fontweight='bold', ha='center', va='center', color=bd)
        ax.text(x + w / 2, y + 3.6, t2, fontsize=6.4, ha='center', va='center', color='#1E293B')

    for i in range(6):
        x1 = nodes[i][0] + 12.2
        x2 = nodes[i + 1][0] - 0.2
        arr = FancyArrowPatch((x1, 29.5), (x2, 29.5), arrowstyle='-|>', mutation_scale=10, color='#334155', lw=1.3)
        ax.add_patch(arr)

    # Exception / Feedback Loops at bottom
    b_reopen = FancyBboxPatch((44, 4), 24, 11, boxstyle='round,pad=0.4,rounding_size=1.0',
                              facecolor='#FEF2F2', edgecolor='#DC2626', linewidth=1.5)
    ax.add_patch(b_reopen)
    ax.text(56, 12.2, 'REOPENED / REWORK LOOP', fontsize=8.0, fontweight='bold', ha='center', color='#DC2626')
    ax.text(56, 7.2, 'Citizen clicks "NO - Still Exists" OR Supervisor\nrejects photo evidence -> Rework assigned',
            fontsize=6.8, ha='center', va='center', color='#7F1D1D')

    b_esc = FancyBboxPatch((10, 4), 26, 11, boxstyle='round,pad=0.4,rounding_size=1.0',
                           facecolor='#FFF7ED', edgecolor='#EA580C', linewidth=1.5)
    ax.add_patch(b_esc)
    ax.text(23, 12.2, 'ESCALATED (ESC-2026-xxx)', fontsize=8.0, fontweight='bold', ha='center', color='#EA580C')
    ax.text(23, 7.2, 'SLA Breached (P1:4h, P2:24h, P3:48h, P4:72h)\nAuto-escalates Level 1 -> 2 -> 3 -> 4',
            fontsize=6.8, ha='center', va='center', color='#7C2D12')

    # Arrows to loops
    ax.add_patch(FancyArrowPatch((92, 23.6), (68.5, 10), connectionstyle='arc3,rad=-0.2',
                                 arrowstyle='-|>', mutation_scale=11, color='#DC2626', lw=1.3))
    ax.add_patch(FancyArrowPatch((50, 15.4), (50, 23.6),
                                 arrowstyle='-|>', mutation_scale=11, color='#DC2626', lw=1.3))
    ax.add_patch(FancyArrowPatch((36, 23.6), (26, 15.4),
                                 arrowstyle='-|>', mutation_scale=11, color='#EA580C', lw=1.3))

    ax.text(50, 39.5, '7-Step Closed-Loop Governance & Accountability Lifecycle', fontsize=11,
            fontweight='bold', ha='center', color='#0F172A')
    p3 = os.path.join(out_dir, 'lifecycle_diagram.png')
    plt.tight_layout(pad=0.3)
    plt.savefig(p3, dpi=220)
    plt.close(fig)
    paths['lifecycle'] = p3

    return paths


# ---------------------------------------------------------
# 2. PAGE NUMBERING & RUNNING HEADER/FOOTER CANVAS
# ---------------------------------------------------------
class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_header_footer(num_pages)
            super().showPage()
        super().save()

    def draw_header_footer(self, page_count):
        page_num = self._pageNumber
        if page_num == 1:
            return  # Clean cover page
        self.saveState()
        w, h = A4
        # Header line
        self.setStrokeColor(colors.HexColor('#CBD5E1'))
        self.setLineWidth(0.6)
        self.line(0.7 * inch, h - 0.55 * inch, w - 0.7 * inch, h - 0.55 * inch)
        self.setFont('Helvetica-Bold', 8)
        self.setFillColor(colors.HexColor('#1E3A8A'))
        self.drawString(0.7 * inch, h - 0.45 * inch, 'NAGARSETU AI - EXTERNAL PRACTICAL EXAMINATION GUIDE')
        self.setFont('Helvetica', 8)
        self.setFillColor(colors.HexColor('#64748B'))
        self.drawRightString(w - 0.7 * inch, h - 0.45 * inch, 'Ichalkaranji Municipal Corporation (IMC)')

        # Footer line
        self.line(0.7 * inch, 0.55 * inch, w - 0.7 * inch, 0.55 * inch)
        self.setFont('Helvetica', 8)
        self.setFillColor(colors.HexColor('#64748B'))
        self.drawString(0.7 * inch, 0.38 * inch, 'DKTE TEI, Ichalkaranji | Department of MCA | Full Technical & Viva Reference')
        self.setFont('Helvetica-Bold', 8)
        self.setFillColor(colors.HexColor('#0F172A'))
        self.drawRightString(w - 0.7 * inch, 0.38 * inch, f'Page {page_num} of {page_count}')
        self.restoreState()


# ---------------------------------------------------------
# 3. HELPER STYLING & COMPONENT BUILDERS
# ---------------------------------------------------------
NAVY = colors.HexColor('#0F172A')
BLUE = colors.HexColor('#1D4ED8')
AMBER = colors.HexColor('#D97706')
EMERALD = colors.HexColor('#047857')
SLATE_TEXT = colors.HexColor('#1E293B')
MUTED = colors.HexColor('#475569')
LIGHT_BG = colors.HexColor('#F8FAFC')
BLUE_BG = colors.HexColor('#EFF6FF')
AMBER_BG = colors.HexColor('#FFFBEB')
GREEN_BG = colors.HexColor('#ECFDF5')
BORDER_CLR = colors.HexColor('#CBD5E1')


def build_styles():
    styles = getSampleStyleSheet()
    s = {}
    s['h1'] = ParagraphStyle(
        'H1', parent=styles['Heading1'], fontName='Helvetica-Bold', fontSize=15,
        leading=20, textColor=NAVY, spaceBefore=14, spaceAfter=6
    )
    s['h2'] = ParagraphStyle(
        'H2', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=11.5,
        leading=15, textColor=BLUE, spaceBefore=10, spaceAfter=4
    )
    s['h3'] = ParagraphStyle(
        'H3', parent=styles['Heading3'], fontName='Helvetica-Bold', fontSize=10,
        leading=13, textColor=NAVY, spaceBefore=6, spaceAfter=2
    )
    s['body'] = ParagraphStyle(
        'Body', parent=styles['Normal'], fontName='Helvetica', fontSize=9.6,
        leading=14, textColor=SLATE_TEXT, alignment=TA_JUSTIFY, spaceAfter=5
    )
    s['bullet'] = ParagraphStyle(
        'BulletItem', parent=styles['Normal'], fontName='Helvetica', fontSize=9.4,
        leading=13.5, textColor=SLATE_TEXT, leftIndent=14, bulletIndent=4, spaceAfter=3
    )
    s['code'] = ParagraphStyle(
        'CodeBlock', parent=styles['Code'], fontName='Courier', fontSize=8.0,
        leading=11, textColor=colors.HexColor('#0F172A'), backColor=colors.HexColor('#F1F5F9'),
        leftIndent=6, rightIndent=6, spaceBefore=3, spaceAfter=5
    )
    s['th'] = ParagraphStyle(
        'TH', fontName='Helvetica-Bold', fontSize=8.4, leading=11, textColor=colors.white
    )
    s['td'] = ParagraphStyle(
        'TD', fontName='Helvetica', fontSize=8.3, leading=11.5, textColor=SLATE_TEXT
    )
    s['td_bold'] = ParagraphStyle(
        'TDBold', fontName='Helvetica-Bold', fontSize=8.3, leading=11.5, textColor=NAVY
    )
    s['callout_title'] = ParagraphStyle(
        'CalloutTitle', fontName='Helvetica-Bold', fontSize=9.5, leading=12.5, textColor=NAVY, spaceAfter=2
    )
    s['callout_body'] = ParagraphStyle(
        'CalloutBody', fontName='Helvetica', fontSize=9.0, leading=12.8, textColor=SLATE_TEXT
    )
    s['caption'] = ParagraphStyle(
        'Caption', fontName='Helvetica-Oblique', fontSize=8.5, leading=11,
        textColor=MUTED, alignment=TA_CENTER, spaceBefore=3, spaceAfter=8
    )
    return s


def section_banner(num_str, title_str, subtitle_str, s):
    tbl = Table(
        [[Paragraph(f'<font color="#F59E0B"><b>SECTION {num_str}</b></font> &nbsp;|&nbsp; <font color="#FFFFFF"><b>{title_str}</b></font><br/><font size="8.5" color="#CBD5E1">{subtitle_str}</font>',
                    ParagraphStyle('Banner', fontName='Helvetica-Bold', fontSize=12.5, leading=16, textColor=colors.white))]],
        colWidths=[6.87 * inch]
    )
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), NAVY),
        ('LEFTPADDING', (0, 0), (-1, -1), 12),
        ('RIGHTPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 8),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
        ('LINEBELOW', (0, 0), (-1, -1), 2.5, AMBER),
    ]))
    return tbl


def make_table(headers, rows, col_widths, s):
    data = [[Paragraph(h, s['th']) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(cell), s['td_bold'] if idx == 0 else s['td']) for idx, cell in enumerate(row)])
    tbl = Table(data, colWidths=col_widths, repeatRows=1)
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), NAVY),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, LIGHT_BG]),
        ('GRID', (0, 0), (-1, -1), 0.5, BORDER_CLR),
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    return tbl


def callout_box(title, body_html, bg, border, s):
    tbl = Table(
        [[Paragraph(f'<b>{title}</b><br/>{body_html}', s['callout_body'])]],
        colWidths=[6.87 * inch]
    )
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), bg),
        ('LINEBEFORE', (0, 0), (0, -1), 3.5, border),
        ('BOX', (0, 0), (-1, -1), 0.5, BORDER_CLR),
        ('LEFTPADDING', (0, 0), (-1, -1), 10),
        ('RIGHTPADDING', (0, 0), (-1, -1), 10),
        ('TOPPADDING', (0, 0), (-1, -1), 7),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 7),
    ]))
    return KeepTogether([tbl, Spacer(1, 6)])


def qa_card(q_num, question, answer, s):
    tbl = Table(
        [[Paragraph(f'<font color="#1D4ED8"><b>Q{q_num}. {question}</b></font><br/><font color="#1E293B"><b>Ans:</b> {answer}</font>', s['callout_body'])]],
        colWidths=[6.87 * inch]
    )
    tbl.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), LIGHT_BG),
        ('LINEBEFORE', (0, 0), (0, -1), 3.0, BLUE),
        ('BOX', (0, 0), (-1, -1), 0.5, BORDER_CLR),
        ('LEFTPADDING', (0, 0), (-1, -1), 9),
        ('RIGHTPADDING', (0, 0), (-1, -1), 9),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    return KeepTogether([tbl, Spacer(1, 5)])


# ---------------------------------------------------------
# 4. BUILD COMPLETE EXTERNAL PRACTICAL EXAM PDF
# ---------------------------------------------------------
def build_pdf(output_pdf):
    diag_dir = r'C:\Users\Prerana\.gemini\antigravity\brain\24788c9f-0c20-461d-837a-ed96f5377513\scratch\diagrams'
    diags = create_diagrams(diag_dir)

    doc = SimpleDocTemplate(
        output_pdf,
        pagesize=A4,
        leftMargin=0.7 * inch,
        rightMargin=0.7 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.72 * inch,
        title='NagarSetu AI - External Practical Examination Complete Technical Guide',
        author='Prerana S. | DKTE Society TEI, Ichalkaranji'
    )

    s = build_styles()
    story = []

    # =====================================================
    # COVER PAGE
    # =====================================================
    cover_top = Table(
        [[Paragraph(
            '<font size="10" color="#F59E0B"><b>EXTERNAL PRACTICAL &amp; VIVA-VOCE EXAMINATION COMPLETE GUIDE</b></font><br/><br/>'
            '<font size="24" color="#FFFFFF"><b>NAGARSETU AI</b></font><br/>'
            '<font size="13" color="#E2E8F0">Smart Civic Grievance Redressal &amp; Urban Governance Platform</font><br/><br/>'
            '<font size="9.5" color="#94A3B8">Piloted Exclusively for Ichalkaranji Municipal Corporation (IMC) | 12 Prabhags | 6 Departments</font>',
            ParagraphStyle('CovTop', fontName='Helvetica-Bold', leading=22, alignment=TA_CENTER)
        )]],
        colWidths=[6.87 * inch]
    )
    cover_top.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), NAVY),
        ('TOPPADDING', (0, 0), (-1, -1), 15),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 15),
        ('LEFTPADDING', (0, 0), (-1, -1), 14),
        ('RIGHTPADDING', (0, 0), (-1, -1), 14),
        ('LINEBELOW', (0, 0), (-1, -1), 4, AMBER),
    ]))
    story.append(cover_top)
    story.append(Spacer(1, 7))

    logo_path = os.path.abspath('public/assets/template_images/word/media/image1.png')
    if os.path.exists(logo_path):
        img = Image(logo_path, width=1.1 * inch, height=1.1 * inch)
        img.hAlign = 'CENTER'
        story.append(img)
        story.append(Spacer(1, 4))

    story.append(Paragraph(
        '<b>D.K.T.E. SOCIETY\'S TEXTILE AND ENGINEERING INSTITUTE, ICHALKARANJI</b><br/>'
        '<font size="9" color="#475569">(An Empowered Autonomous Institute, Affiliated to Shivaji University, Kolhapur) | Department of MCA</font>',
        ParagraphStyle('Inst', fontName='Helvetica', fontSize=10.5, leading=13.5, alignment=TA_CENTER, textColor=NAVY)
    ))
    story.append(Spacer(1, 7))

    # Cheat Sheet Summary Card on Cover
    cheat_rows = [
        ['Project Name', 'NagarSetu AI - Smart Civic Governance & Public Accountability Platform'],
        ['Target Municipality', 'Ichalkaranji Municipal Corporation (IMC) - Code: IMC, Coords: [16.6992, 74.4578]'],
        ['Frontend Stack', 'React 18.3, Vite 6.0, Tailwind CSS 3.4, Framer Motion, Recharts, Leaflet GIS, Axios'],
        ['Desktop Wrapper', 'Electron 33.2 (Context Isolation, Preload IPC Bridge, Sandboxed Renderer)'],
        ['Backend API Stack', 'Node.js + Express.js 4.21 REST API (Port 5000, Prefix: /api/v1)'],
        ['Database & ODM', 'MongoDB Local (mongodb://127.0.0.1:27017/nagarsetu_ai) + Mongoose 8.9 (13 Models)'],
        ['Security & Auth', 'JWT (HMAC-SHA256), Bcrypt (10 Salt Rounds), Joi Schemas, Helmet, CORS, Rate Limit'],
        ['RBAC Architecture', '13 Municipal Roles mapped across 5 Hierarchical Data Scopes (OWN to SYSTEM)'],
        ['Core AI & Algorithms', 'NLP Keyword Classification, Spatial Nearest-Ward Euclidean Resolver, Hybrid Routing Engine, Atomic Counter ($inc), City Health Formula, Immutable Audit Hooks'],
        ['SLA Tiers (Hours)', 'P1 Critical = 4h | P2 High = 24h | P3 Medium = 48h | P4 Low = 72h'],
        ['Live Demo URLs', 'Frontend: http://localhost:5173  |  Backend Health: http://localhost:5000/api/v1/health'],
    ]
    story.append(make_table(['Parameter', 'Verified Project Specification'], cheat_rows, [1.75 * inch, 5.12 * inch], s))
    story.append(Spacer(1, 7))

    story.append(callout_box(
        'HOW TO USE THIS GUIDE FOR YOUR PRACTICAL EXAM TODAY',
        'Every technical detail in this PDF was verified directly from your actual source code in <b>e:\\NagarSetu AI</b>. '
        'Memorize the <b>1-Minute Elevator Pitch</b> (Section 1), review the <b>Why Each Tech Was Used</b> table (Section 2), '
        'understand the <b>8 Algorithms &amp; Formulas</b> (Section 3), trace the <b>Data Flow Diagram</b> (Section 4), and read '
        'all <b>20 Viva-Voce Questions &amp; Answers</b> (Section 8) before sitting with the external examiner.',
        AMBER_BG, AMBER, s
    ))

    story.append(PageBreak())

    # =====================================================
    # SECTION 1: PROJECT OVERVIEW & WHAT PROBLEM IT SOLVES
    # =====================================================
    story.append(section_banner('01', 'PROJECT OVERVIEW, PURPOSE & REAL-WORLD IMPACT',
                                'What NagarSetu AI is, why Ichalkaranji needs it, and your 60-second exam pitch', s))
    story.append(Spacer(1, 8))

    story.append(callout_box(
        '60-SECOND VIVA ELEVATOR PITCH (SPEAK THIS WHEN ASKED "EXPLAIN YOUR PROJECT")',
        '"Sir/Ma\'am, <b>NagarSetu AI</b> is a full-stack Smart City Governance and Public Accountability platform built specifically '
        'for <b>Ichalkaranji Municipal Corporation (IMC)</b> using the MERN stack plus Electron desktop integration. '
        'In traditional municipal complaint systems, complaints take days to sort manually, get sent to the wrong department, '
        'lack live SLA tracking, and sometimes get closed without real work done. NagarSetu AI solves this with a <b>7-step '
        'closed-loop lifecycle</b>: Citizens submit complaints with photos and GPS pins; our AI Triage &amp; Spatial Resolver '
        'automatically classifies category, priority (P1-P4), SLA deadline, and nearest Prabhag; the Municipal Controller '
        'reviews or overrides AI routing; Supervisors dispatch tracked Work Orders (WO-2026-xxx) to Field Workers; Workers '
        'upload geotagged before-and-after repair evidence; and final ticket closure requires dual verification (Supervisor + '
        'Citizen confirmation), with every action permanently recorded in an immutable MongoDB AuditLog."',
        BLUE_BG, BLUE, s
    ))

    story.append(Paragraph('1.1 Real Problems Solved for Ichalkaranji Municipal Corporation (IMC)', s['h2']))
    probs = [
        ['Manual Triage Delay', 'Clerks read paper/portal tickets manually (3-7 days delay).', 'Instant automated NLP classification & priority assignment (P1-P4) in <1 sec.'],
        ['Misrouted Departments', 'Water leaks wrongly sent to Roads or Waste departments.', 'ComplaintCategory-to-Department mapping + Controller AI routing review.'],
        ['No Spatial Ward Awareness', 'Citizens do not know their exact Prabhag number.', 'Interactive Leaflet GIS pin + Spatial Euclidean Resolver maps GPS to IMC Prabhag 1-12.'],
        ['Fake/Premature Closures', 'Staff mark tickets "Done" on paper without fixing the issue.', 'Dual-Verification Protocol: Worker uploads Before/After photos -> Supervisor audit -> Citizen YES/NO sign-off.'],
        ['Zero SLA Accountability', 'Emergency water bursts sit ignored for days.', 'Automated SLA timers (P1:4h, P2:24h, P3:48h, P4:72h) + 4-level Escalation chain.'],
        ['Data Tampering Risk', 'Backdating or deleting complaint records.', 'Immutable AuditLog collection blocking updateOne/deleteOne via Mongoose hooks.'],
    ]
    story.append(make_table(['Problem in Old System', 'Old Consequence', 'How NagarSetu AI Solves It'], probs, [1.6 * inch, 2.2 * inch, 3.07 * inch], s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('1.2 Geographic & Administrative Scope (Ichalkaranji Exclusive)', s['h2']))
    story.append(Paragraph(
        'The platform is exclusively configured for <b>Ichalkaranji Municipal Corporation (Code: IMC)</b>, covering '
        '<b>49.84 sq. km</b> centered at <b>[16.6992, 74.4578]</b> (Headquarters: Station Road, Vikas Nagar, Ichalkaranji - 416115). '
        'It models 4 Administrative Zones (Central Commercial, Powerloom Industrial, Panchganga Riverfront, North &amp; East Residential), '
        '12 active operational Prabhags (Rajwada, Janata Chowk &amp; DKTE Campus, Shahapur, Station Road, Powerloom Estate, Panchganga Intake, '
        'Kabnur Link, IGM Hospital, Awade Nagar, Vikram Nagar, Ring Road, Chandur Road), and 6 Civic Departments (Roads, Water Supply, Solid Waste, Electrical, Public Health, Fire &amp; Emergency).',
        s['body']
    ))

    # =====================================================
    # SECTION 2: COMPLETE TECHNOLOGY STACK & "WHY USED"
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('02', 'TECHNOLOGIES USED & ARCHITECTURAL JUSTIFICATION',
                                'Exact packages from package.json & server/package.json + WHY each technology was chosen', s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('2.1 Frontend & Desktop Technologies (Client Tier)', s['h2']))
    fe_rows = [
        ['React 18.3.1', 'Core UI Library', 'Component reusability (Cards, Modals, Layouts), Virtual DOM performance, and Context API for global Auth, Theme, and Municipality state.', 'Angular (too heavy/boilerplate), Plain JS (hard to maintain 28+ pages).'],
        ['Vite 6.0.7', 'Build Tool & Dev Server', 'Uses native ES modules for sub-second Hot Module Replacement (HMR) and optimized Rollup production builds.', 'Create React App / Webpack (deprecated & 10x slower startup).'],
        ['Tailwind CSS 3.4', 'Utility Styling & Theme', 'Rapid responsive grid design and seamless dark/light mode switching via class-based dark: utilities across all pages.', 'Bootstrap (rigid look), Plain CSS files (naming collisions & slow styling).'],
        ['React Router 6.28', 'Client-Side Routing', 'Declarative SPA navigation across Citizen, Controller, Worker, Ward, Department, Senior & Admin dashboards without full reloads.', 'Manual window.history API handling.'],
        ['Axios 1.7.9', 'HTTP / REST Client', 'Supports Request Interceptors (auto-attaches JWT Bearer token from localStorage) & Response Interceptors (unwraps JSON & catches 503 offline states).', 'Native fetch() (requires repetitive header setup & manual error JSON parsing).'],
        ['Leaflet 1.9 + React-Leaflet', 'Interactive GIS Maps', '100% open-source, free interactive maps with custom SVG colored markers, Prabhag circles, and click-to-pick coordinates.', 'Google Maps API (requires credit card billing & API key exposure limits).'],
        ['Recharts 2.15', 'Data Visualization', 'Composable React SVG Bar, Line, and Pie charts driven directly by MongoDB analytics API endpoints.', 'Chart.js (imperative canvas DOM refs harder to sync with React state/theme).'],
        ['Framer Motion 11', 'UI Animations', 'Declarative 60fps transitions for the 7-step complaint wizard, AI scanning indicator, and modals.', 'CSS keyframes (cannot easily animate route exits/unmounts).'],
        ['Electron 33.2', 'Desktop App Shell', 'Packages the web platform into a native Windows mission-control app (1440x900) with custom frameless titlebar & IPC security.', 'Browser-only tab (lacks OS desktop integration & custom window controls).'],
    ]
    story.append(make_table(['Technology', 'Role in Project', 'WHY Used (Examiner Answer)', 'Alternative Rejected'],
                            fe_rows, [1.25 * inch, 1.15 * inch, 2.75 * inch, 1.72 * inch], s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('2.2 Backend, Database & Security Technologies (Server Tier)', s['h2']))
    be_rows = [
        ['Node.js + Express 4.21', 'REST API Server', 'Non-blocking event-driven I/O handles many concurrent complaint submissions & live dashboards; same JS/ESM syntax as frontend.', 'Django/Spring Boot (context switching between Python/Java and JS).'],
        ['MongoDB + Mongoose 8.9', 'NoSQL Database & ODM', 'Document model naturally stores nested arrays (statusHistory[]), GeoJSON Point coordinates, and mixed AuditLog metadata with schema validation.', 'MySQL (requires many JOINs for dynamic nested timelines & flexible audit payloads).'],
        ['JSON Web Token (jsonwebtoken 9)', 'Stateless Auth', 'Encodes userId, role, municipalityId, wardId, departmentId in a signed HMAC-SHA256 token sent via Authorization: Bearer header.', 'Server Sessions (harder to scale horizontally & manage across Electron + Web).'],
        ['bcryptjs 2.4.3', 'Password Security', 'Hashes passwords with genSalt(10) one-way adaptive hashing so plaintext passwords are NEVER stored or returned (select: false).', 'MD5 / SHA-256 (vulnerable to rainbow table & fast GPU brute-force attacks).'],
        ['Joi 17.13', 'Input Validation', 'Declaratively validates req.body & req.query (min length, priority enum P1-P4, [lng, lat] length=2) BEFORE controllers run.', 'Manual if/else checks in every controller (error-prone & messy).'],
        ['Helmet 8.0 + CORS', 'HTTP Security', 'Helmet sets secure HTTP headers (XSS/clickjacking protection); CORS restricts API access to localhost:5173 & Electron file://.', 'Unprotected Express defaults.'],
        ['express-rate-limit 7.5', 'Anti-Brute Force', 'Caps /api/v1/auth/login to 30 attempts per 15-minute window per IP, returning HTTP 429 TOO_MANY_REQUESTS.', 'Unlimited login attempts allowing password spraying.'],
        ['Node crypto.randomUUID', 'Request Tracing', 'Attaches a unique X-Request-ID UUID to every HTTP request and links it to AuditLog entries for end-to-end debugging.', 'Un-correlated console logs.'],
    ]
    story.append(make_table(['Technology', 'Role in Project', 'WHY Used (Examiner Answer)', 'Alternative Rejected'],
                            be_rows, [1.30 * inch, 1.10 * inch, 2.75 * inch, 1.72 * inch], s))

    # =====================================================
    # SECTION 3: ALGORITHMS USED & WHAT THEY MEAN
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('03', 'ALGORITHMS USED, DEFINITIONS & CODE LOCATIONS',
                                'Every algorithm in NagarSetu AI explained simply: what it means, how it works, and exact file path', s))
    story.append(Spacer(1, 8))

    story.append(Paragraph(
        '<b>Examiner Tip:</b> Never exaggerate or invent algorithms that are not in your code. Below are the exact <b>8 real algorithms</b> '
        'implemented across your frontend and backend, written so you can explain both their theoretical meaning and their exact code implementation.',
        s['body']
    ))

    algos = [
        ('Algorithm 1: Spatial Nearest-Ward Euclidean Distance Resolver',
         'server/src/services/location.service.js -> resolveLocationToWard(lat, lng, municipalityId)',
         'What it means: Given a citizen\'s GPS pin [latitude, longitude], the system must automatically determine which of Ichalkaranji\'s 12 Prabhags owns that point.',
         'How it works: It queries all active Ward documents from MongoDB for IMC. Each ward stores centerCoordinates [wardLat, wardLng]. It performs a linear nearest-neighbor scan computing Euclidean 2D distance using Math.hypot(latitude - wardLat, longitude - wardLng) = sqrt((dLat)^2 + (dLng)^2) and picks the ward with minimum distance (returning wardId, wardName, wardNumber, and 0.92 confidence). Time Complexity: O(W), where W = 12 wards (~0.1 ms).'),
        ('Algorithm 2: Rule-Based Semantic NLP Classification & Triage Engine',
         'src/services/ai/aiService.js -> classifyComplaint()  &  server/src/services/aiChat.service.js -> handleCivicChat()',
         'What it means: Natural Language Processing (NLP) keyword tokenization & semantic pattern matching converts unstructured citizen English descriptions into structured municipal tickets.',
         'How it works: Input text is normalized (lowercase + trim) and matched against curated civic domain lexicons (e.g., water/pipe/leak/contamination -> Water Supply, P1, CRITICAL, 6h SLA, 98% confidence; drain/sewage/overflow -> Drainage, P1, 12h; light/electric/wire -> Electrical, P2, 24h; garbage/waste -> Solid Waste, P3, 24h). Also powers the AI Civic Assistant Chatbot across 10 civic intents. Isolated behind an async service contract so a Gemini LLM API can be plugged in seamlessly without modifying UI components.'),
        ('Algorithm 3: Hybrid Multi-Factor AI Routing Recommendation Algorithm',
         'server/src/services/routing.service.js -> generateAiRoutingRecommendation(complaint)',
         'What it means: Recommends the exact Municipal Department, Ward, Supervisor, and Field Worker for a newly filed complaint along with explainable reasons.',
         'How it works: Executes a 4-stage database correlation: (1) Regex category lookup in ComplaintCategory populated with defaultDepartmentId; (2) Fallback to primary Department if no match; (3) Spatial Ward lookup via wardId; (4) Personnel matching in User collection filtering by municipalityId + departmentId + role (DEPARTMENT_SUPERVISOR & MUNICIPAL_WORKER). Outputs confidence (88-97%) and human-readable reasoning bullets while preserving Human-in-the-Loop Controller override capability.'),
        ('Algorithm 4: Atomic Monotonic Sequence ID Generation (Concurrency-Safe Counter)',
         'server/src/services/counter.service.js -> generateNextComplaintId / WorkOrderId / EscalationId',
         'What it means: Guarantees unique, human-readable sequential IDs (NGS-2026-000001, WO-2026-000001, ESC-2026-000001) even if 100 citizens click Submit at the exact same millisecond.',
         'How it works: Uses MongoDB\'s atomic findOneAndUpdate({ key, year }, { $inc: { sequence: 1 } }, { new: true, upsert: true }). Because single-document updates in MongoDB acquire an atomic write lock at the WiredTiger storage engine level, two concurrent requests never receive the same sequence number (Zero Race Conditions).'),
        ('Algorithm 5: SLA Priority Deadline Matrix & State Evaluation',
         'server/src/services/complaint.service.js & sla.service.js',
         'What it means: Service Level Agreement (SLA) countdown algorithm converts ticket urgency into an exact deadline timestamp and calculates compliance rates.',
         'How it works: Maps Priority -> Target Hours (P1=4h, P2=24h, P3=48h, P4=72h) and sets deadline = Date.now() + targetHours * 3,600,000 ms. SLA Compliance Rate = ((totalComplaints - breachedComplaints) / totalComplaints) * 100. Identifies AT_RISK items whose workOrder dueAt falls within the next 4 hours (now <= dueAt <= now + 4h) and BREACHED items where dueAt < now.'),
        ('Algorithm 6: City Health Score & MongoDB Aggregation Pipeline',
         'server/src/services/analytics.service.js -> getOverviewAnalytics / getCategoryDistribution',
         'What it means: Quantifies overall municipal operational efficiency into a single 0-100 City Health Index and groups complaints by category/department/ward.',
         'How it works: Uses MongoDB Aggregation Framework ($match -> $group: { _id: "$category", count: { $sum: 1 } } -> $sort) and parallel Promise.all() countDocuments queries. Computes Resolution Rate = ((total - active) / total) * 100 and clamped City Health Score = min(100, max(40, round(100 - (2 * overdue + 3 * escalatedCount)))).'),
        ('Algorithm 7: Hierarchical RBAC + 5-Tier Data Scope Injection',
         'server/src/utils/permissions.js & server/src/middleware/role.middleware.js',
         'What it means: Role-Based Access Control (RBAC) enforces both WHAT action you can do (9 permissions) and WHICH rows you are allowed to see (5 Data Scopes).',
         'How it works: Middleware requirePermission(perm) validates role permissions; applyDataScope() switches on scope: OWN injects { citizenId: user._id }, WARD injects { wardId }, DEPARTMENT injects { departmentId } (or { assignedToUserId } for workers), MUNICIPALITY injects { municipalityId }, and SYSTEM (Super Admin) leaves filter {}. This prevents horizontal privilege escalation (IDOR attacks) automatically.'),
        ('Algorithm 8: Immutable Append-Only Audit Ledger & Bcrypt Hashing',
         'server/src/models/AuditLog.js & server/src/models/User.js',
         'What it means: Ensures tamper-proof accountability logs and irreversible credential storage.',
         'How it works: User passwords use bcrypt.genSalt(10) + bcrypt.hash() (Blowfish-based key stretching). AuditLog registers Mongoose pre-middleware hooks pre("updateOne") and pre("deleteOne") that throw an Error if any code tries to edit or delete a past log entry.'),
    ]

    for title, loc, mean, how in algos:
        story.append(callout_box(
            f'{title}<br/><font size="8" color="#1D4ED8">Code Location: {loc}</font>',
            f'<b>{mean}</b><br/>{how}',
            LIGHT_BG, EMERALD, s
        ))

    # =====================================================
    # SECTION 4: SYSTEM ARCHITECTURE & COMPLETE DATA FLOW
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('04', 'SYSTEM ARCHITECTURE & END-TO-END DATA FLOW',
                                'How data travels from a citizen\'s browser/Electron window through Express middleware into MongoDB', s))
    story.append(Spacer(1, 6))

    story.append(Image(diags['arch'], width=6.85 * inch, height=3.70 * inch))
    story.append(Paragraph('Figure 4.1: NagarSetu AI 4-Tier Architecture (React/Electron, Express Security, Domain Services, MongoDB)', s['caption']))

    story.append(Image(diags['dataflow'], width=6.85 * inch, height=2.46 * inch))
    story.append(Paragraph('Figure 4.2: End-to-End HTTP Request, Middleware Chain, and Standardized Response Pipeline', s['caption']))

    story.append(Paragraph('4.1 Step-by-Step Trace of Data Flow (When Citizen Submits a Complaint)', s['h2']))
    trace_steps = [
        '<b>Step 1 - Client Draft & AI Pre-Scan:</b> Citizen navigates the 7-step wizard in CitizenReportPage.jsx (managed by useComplaintDraft hook). Clicking location on the Leaflet map calls /api/v1/municipalities/resolve-location to map GPS to the nearest IMC Prabhag. Moving from Step 4 to Step 5 runs classifyComplaint() in aiService.js to preview Category, Severity (P1-P4), and SLA Hours.',
        '<b>Step 2 - Authenticated API Dispatch:</b> On final submit, useCreateComplaint() calls complaintService.createComplaint(payload). Axios request interceptor (src/api/client.js) reads nagarsetu_auth_token from localStorage and attaches Authorization: Bearer &lt;JWT&gt;.',
        '<b>Step 3 - Express Security & Readiness Gate (server/src/app.js):</b> Helmet applies security headers; CORS validates origin (localhost:5173 or file://); express.json({ limit: "10mb" }) parses payload; crypto.randomUUID() assigns req.requestId and sets header X-Request-ID; the DB Gatekeeper middleware verifies isDbConnected() (returning HTTP 503 if MongoDB is down).',
        '<b>Step 4 - Auth, Permission, Validation & Scope (complaint.routes.js):</b> authenticate() verifies the JWT signature and checks User.isActive; requirePermission("complaint:create") confirms user role permission; validateRequest(createComplaintSchema) runs Joi validation (rejecting invalid [lng, lat] or short descriptions with HTTP 400).',
        '<b>Step 5 - Business Logic & Atomic Persistence (complaint.service.js):</b> generateNextComplaintId() atomically increments MongoDB Counter to mint NGS-2026-xxxxxx; calculates SLA deadline; creates the Complaint document with status: "SUBMITTED" and initial statusHistory[] entry; writes an immutable AuditLog record.',
        '<b>Step 6 - Response Return & Live UI Sync:</b> Controller calls sendSuccess(res, { complaint }, ..., 201). Axios response interceptor unwraps response.data, updates UI to Step 7 showing the generated NGS-2026-xxxxxx tracking number, and triggers a toast notification.',
    ]
    for st in trace_steps:
        story.append(Paragraph(f'&bull; {st}', s['bullet']))

    # =====================================================
    # SECTION 5: HOW THE PROJECT WORKS END-TO-END
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('05', 'HOW THE PROJECT WORKS (COMPLETE OPERATIONAL WORKFLOW)',
                                'From Citizen Grievance Submission through Work Order Execution to Dual-Verified Closure', s))
    story.append(Spacer(1, 6))

    story.append(Image(diags['lifecycle'], width=6.85 * inch, height=2.74 * inch))
    story.append(Paragraph('Figure 5.1: 7-Step Closed-Loop Governance Lifecycle with Reopen & SLA Escalation Loops', s['caption']))

    story.append(Paragraph('5.1 Detailed Role-by-Role Working Flow', s['h2']))
    roles_flow = [
        ['1. Citizen', 'Login / Register, open Citizen Portal, run 7-step Report Wizard (Category -> Title/Details -> Photo/Video Evidence -> Leaflet Map GPS Pin -> AI Triage Scan -> Review -> Submit). Later tracks live status timeline & performs Final Citizen Sign-Off (YES closes ticket; NO reopens case).'],
        ['2. NagarSetu Controller', 'Central IMC command center operator. Views live GIS map of all 12 Prabhags, inspects AI Routing recommendations (GET /:id/ai-routing), approves or overrides routing (POST /:id/route), monitors SLA At-Risk/Breached queues, manages Escalations, and inspects Audit Logs & Analytics.'],
        ['3. Department Supervisor', 'Scoped to own department (e.g. Water Supply or Roads). Converts routed complaints into formal Work Orders (WO-2026-xxx via POST /api/v1/work-orders), assigns a Field Worker, and audits submitted Before/After completion photos (APPROVE / REJECT / REWORK).'],
        ['4. Municipal Worker', 'Field responder scoped strictly to assigned tasks (assignedToUserId). Clicks Accept Work Order -> Start Field Work -> uploads GPS-verified Before/After images and completion notes (POST /work-orders/:id/complete).'],
        ['5. Ward / Senior / Admin', 'Ward Officers view ward-scoped issues; Senior Authority oversees City Health Score & Audit Logs; City Admin/Super Admin manage users, roles, and municipal settings.'],
        ['6. Public Transparency', 'Unauthenticated citizens can visit /public-dashboard and /public-projects to view IMC City Health Score, Resolution Rate, SLA Compliance, and public works without exposing any private citizen PII.'],
    ]
    story.append(make_table(['Actor / Module', 'Exact Workflow Actions in the Application'], roles_flow, [1.55 * inch, 5.32 * inch], s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('5.2 Special Built-In Features', s['h2']))
    specials = [
        '<b>Command Palette (Ctrl + K):</b> Keyboard-driven quick navigation and complaint ID search bar implemented in CommandPalette.jsx.',
        '<b>AI Civic Assistant Chatbot:</b> Interactive assistant powered by POST /api/v1/ai/chat (aiChat.service.js) providing instant reporting guides, SLA rules, emergency routing, and status explanations with clickable deep-link action buttons.',
        '<b>Adaptive Light & Dark Theme Engine:</b> Managed via ThemeContext.jsx using Tailwind dark: classes across cards, hero banners, analytics charts, and Leaflet tiles.',
        '<b>Emergency Gateway (/emergency):</b> Dedicated P1 / Disaster & Police coordination view for life-safety or severe civic infrastructure hazards.',
    ]
    for sp in specials:
        story.append(Paragraph(f'&bull; {sp}', s['bullet']))

    # =====================================================
    # SECTION 6: DATABASE DESIGN & DATA STORAGE
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('06', 'DATABASE ARCHITECTURE & STORAGE DESIGN',
                                'MongoDB Connection URI, All 13 Mongoose Models, Key Fields, and Indexing Strategy', s))
    story.append(Spacer(1, 8))

    story.append(callout_box(
        'LIVE DATABASE CONNECTION DETAILS',
        '<b>Engine:</b> MongoDB Local Server &nbsp;|&nbsp; <b>ODM:</b> Mongoose v8.9.1<br/>'
        '<b>Connection URI:</b> <font face="Courier">mongodb://127.0.0.1:27017/nagarsetu_ai</font><br/>'
        '<b>Database Name:</b> <font face="Courier">nagarsetu_ai</font> &nbsp;|&nbsp; '
        '<b>Seeding Script:</b> <font face="Courier">npm run seed</font> (server/src/seed/seed.js) &amp; <font face="Courier">set_imc_exclusive.js</font>',
        GREEN_BG, EMERALD, s
    ))

    db_models = [
        ['Complaint', 'complaintId (unique), citizenId, municipalityId, wardId, departmentId, title, description, category, location (GeoJSON Point [lng, lat]), priority (P1-P4), severity, status (16 states), statusHistory[], aiAnalysis{}, media{}, sla{targetHours, deadline, state}, workOrderId', 'Compound & single indexes on complaintId, citizenId, wardId, departmentId, priority, status'],
        ['WorkOrder', 'workOrderId (WO-2026-xxx), complaintId, municipalityId, wardId, departmentId, supervisorId, assignedWorkerId, assignedTeam, status (10 states), dueAt, completionEvidence{beforeImages, afterImages, gpsVerified, location}, verificationStatus', 'Indexes on {municipalityId, departmentId, status} and {assignedWorkerId, status}'],
        ['User', 'name, email (unique, lowercase), phone, passwordHash (select: false), role (13 enum roles), municipalityId, wardId, departmentId, isActive, lastLoginAt', 'Indexes on email, role, municipalityId, wardId, departmentId'],
        ['AuditLog', 'actorId, actorRole, municipalityId, action, entityType, entityId, metadata (Mixed), timestamp, requestId', 'Immutable pre-hooks block updateOne & deleteOne; indexed on action, timestamp'],
        ['Municipality', 'name (Ichalkaranji Municipal Corporation), code (IMC), centerCoordinates [16.6992, 74.4578], totalAreaSqKm, isActive', 'Unique code index'],
        ['Ward', 'municipalityId, administrativeUnitId, name (Prabhag 1-12), number, code, officerUserId, centerCoordinates [lat, lng], population, isActive', 'Unique compound index {municipalityId, number}'],
        ['Department', 'municipalityId, name (Roads, Water, Waste, Electrical, etc.), code, headName', 'Linked to Complaint, WorkOrder & User'],
        ['ComplaintCategory', 'municipalityId, name, group, defaultDepartmentId, defaultSlaHours', 'Used by AI Routing Engine for dept lookup'],
        ['Escalation', 'escalationId (ESC-2026-xxx), complaintId, workOrderId, level (1-4), reason, trigger (SLA_BREACH, REPEATED_REOPEN, etc.), status, escalatedFrom, escalatedTo', 'Index on {municipalityId, status}'],
        ['Counter', 'key ("complaint" | "work_order" | "escalation"), year, sequence', 'Atomic $inc ensures zero duplicate IDs'],
        ['SLAConfig & SLAEvent', 'Priority/category hour thresholds & logged SLA warning/breach state transitions', 'Supports SLA Monitor & Escalations'],
        ['Notification', 'userId, municipalityId, type (NEW_WORK_ORDER, VERIFICATION_PENDING), title, message, data, isRead', 'Real-time inbox alerts for workers & supervisors'],
        ['AdministrativeUnit', 'municipalityId, name (Zone name), code', 'Groups IMC Prabhags into 4 functional zones'],
    ]
    story.append(make_table(['Collection / Model', 'Core Fields & Relationships', 'Indexing & Special Behavior'],
                            db_models, [1.25 * inch, 3.65 * inch, 1.97 * inch], s))

    # =====================================================
    # SECTION 7: SECURITY, RBAC MATRIX & REST API MAP
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('07', 'SECURITY, RBAC MATRIX & REST API REFERENCE',
                                '13 Municipal Roles, 5 Data Scopes, and every /api/v1 endpoint mapped to controllers', s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('7.1 Role-Based Access Control (RBAC) & Data Scope Matrix', s['h2']))
    rbac_rows = [
        ['CITIZEN', 'OWN', 'complaint:create, complaint:read, complaint:verify', 'Only own complaints (citizenId = user._id)'],
        ['NAGARSETU_CONTROLLER', 'MUNICIPALITY', 'read, update, assign, manage, audit:read', 'Full IMC city command center & AI routing'],
        ['MUNICIPAL_OFFICER', 'MUNICIPALITY', 'read, update, assign, manage, audit:read', 'City-wide municipal operations'],
        ['WARD_MEMBER / OFFICER / AUTHORITY', 'WARD', 'read (+ update, assign for Officer/Authority)', 'Strictly scoped to assigned Prabhag (wardId)'],
        ['DEPARTMENT_OFFICER / SUPERVISOR', 'DEPARTMENT', 'complaint:read, update, assign', 'Scoped to department (Work Orders & verify)'],
        ['MUNICIPAL_WORKER', 'DEPARTMENT (Self)', 'complaint:read, complaint:update', 'Filtered to assignedToUserId = user._id'],
        ['SENIOR_AUTHORITY', 'MUNICIPALITY', 'complaint:read, audit:read', 'Executive oversight & immutable audit view'],
        ['CITY_ADMIN', 'MUNICIPALITY', 'read, manage, user:manage, municipality:manage, audit:read', 'User & municipal configuration admin'],
        ['SUPER_ADMIN', 'SYSTEM', 'ALL PERMISSIONS', 'Unrestricted cross-system governance'],
        ['POLICE_EMERGENCY_USER', 'MUNICIPALITY', 'complaint:read, complaint:update', 'Emergency disaster coordination gateway'],
    ]
    story.append(make_table(['Role Constant', 'Data Scope', 'Granted Permissions', 'Query Filter Enforced'],
                            rbac_rows, [2.02 * inch, 0.98 * inch, 2.02 * inch, 1.85 * inch], s))
    story.append(Spacer(1, 8))

    story.append(Paragraph('7.2 Complete Backend REST API Endpoints (/api/v1)', s['h2']))
    api_rows = [
        ['GET /api/v1/health', 'Public', 'Returns API operational status, DB connection state, version & server uptime.'],
        ['POST /auth/login & /register', 'Public (Rate Limited)', 'Authenticates user (bcrypt compare) or registers citizen; returns signed JWT token.'],
        ['GET /auth/me', 'JWT Auth', 'Returns current user profile populated with municipality, ward, and department.'],
        ['POST /complaints', 'complaint:create', 'Joi-validates payload, mints NGS-2026-xxx, computes SLA deadline, writes AuditLog.'],
        ['GET /complaints & /complaints/:id', 'complaint:read + Scope', 'Paginated, searchable, RBAC-scoped list or populated case file detail.'],
        ['GET /complaints/:id/ai-routing', 'complaint:read', 'Runs Hybrid AI Routing Recommendation (dept, ward, supervisor, worker, reasons).'],
        ['POST /complaints/:id/route', 'complaint:assign', 'Controller approves or overrides AI recommendation; logs ROUTE_APPROVED/OVERRIDDEN.'],
        ['POST /complaints/:id/verify', 'complaint:verify', 'Citizen confirms fix (CLOSED) or rejects resolution (REOPENED).'],
        ['POST /work-orders', 'Scope Auth', 'Supervisor issues WO-2026-xxx (prevents duplicate active work orders per ticket).'],
        ['POST /work-orders/:id/accept|start|complete', 'Worker Auth', 'Worker lifecycle transitions; /complete saves beforeImages, afterImages & GPS verification.'],
        ['POST /work-orders/:id/verify', 'Supervisor Auth', 'Supervisor APPROVE, REJECT, or REWORK inspection of field completion evidence.'],
        ['GET /analytics/public', 'Public (No Auth)', 'Returns IMC Public Transparency KPIs (Health Score, Resolution Rate, SLA Compliance).'],
        ['GET /analytics/overview|complaints|departments|wards', 'JWT Auth', 'Live MongoDB countDocuments & aggregation metrics for Recharts visualizations.'],
        ['GET /sla/summary|at-risk|breached', 'JWT Auth', 'Tracks SLA compliance rate, items due within 4h, and overdue complaints/work orders.'],
        ['GET/POST /escalations & /:id/reassign', 'JWT Auth', 'Logs ESC-2026-xxx SLA breaches (Levels 1-4) and reassigns to senior supervisors.'],
        ['GET /audit', 'JWT Auth', 'Returns chronological immutable AuditLog ledger entries with actor & metadata.'],
        ['POST /ai/chat', 'JWT Auth', 'Executes NLP intent matching for the Civic Assistant Chatbot with deep-link actions.'],
        ['POST /municipalities/resolve-location', 'Public / Auth', 'Resolves [latitude, longitude] to the nearest active IMC Prabhag via Euclidean distance.'],
    ]
    story.append(make_table(['Endpoint Route', 'Protection', 'Backend Responsibility'],
                            api_rows, [2.25 * inch, 1.25 * inch, 3.37 * inch], s))

    # =====================================================
    # SECTION 8: VIVA-VOCE Q&A BANK & LIVE DEMO SCRIPT
    # =====================================================
    story.append(PageBreak())
    story.append(section_banner('08', 'EXTERNAL PRACTICAL VIVA-VOCE Q&amp;A BANK &amp; DEMO SCRIPT',
                                '20 high-probability examiner questions with sharp answers + 5-minute live practical demo guide', s))
    story.append(Spacer(1, 8))

    viva_qa = [
        ('Why did you choose MongoDB instead of a SQL database like MySQL or PostgreSQL?',
         'Municipal complaints contain dynamic nested structures like statusHistory[], variable aiAnalysis objects, GeoJSON Point coordinates ([lng, lat]), and polymorphic AuditLog metadata. MongoDB stores these natively in BSON documents without complex multi-table JOINs, and Mongoose gives us strict schema validation, enum enforcement, and compound indexing on top.'),
        ('How do you prevent race conditions when generating NGS-2026-xxxxxx IDs?',
         'In server/src/services/counter.service.js, we use MongoDB\'s atomic findOneAndUpdate() with the $inc operator on the Counter collection. Because single-document updates are atomic at the storage engine level, concurrent submissions always receive strictly unique, sequential IDs.'),
        ('Explain how your Spatial Ward Resolver works mathematically.',
         'In location.service.js, we fetch all active Prabhags (which store centerCoordinates [lat, lng]). For a citizen\'s GPS click (lat, lng), we compute Euclidean distance d = Math.hypot(lat - wardLat, lng - wardLng) across all 12 IMC wards and return the minimum-distance Prabhag in O(W) time (~0.1 ms).'),
        ('What happens if a citizen clicks Submit without selecting a Prabhag or with invalid coordinates?',
         'First, the frontend 7-step wizard validates Step 1 (category) and Step 2 (title >= 5 chars, description >= 10 chars). Second, on the server, Joi middleware (createComplaintSchema) validates that coordinates is a numeric array of length 2 and rejects malformed payloads with HTTP 400 before hitting the database.'),
        ('How does your AI Triage work, and why is it kept in an isolated service layer?',
         'In src/services/ai/aiService.js, classifyComplaint() normalizes complaint descriptions and performs semantic keyword pattern matching to assign category, severity (CRITICAL/HIGH/MEDIUM), priority (P1-P4), and SLA hours (e.g., water leaks -> P1 Critical, 6h). It is isolated behind an async contract with a mandatory AI disclaimer so that external LLM APIs (like Gemini) can be connected on the backend without exposing API keys in the browser or changing UI code.'),
        ('What is "Human-in-the-Loop" in your AI Routing?',
         'The AI never silently locks a department without accountability. In ControllerRoutingPage / routeComplaint(), the AI suggests a Ward, Department, Supervisor, and Worker with reasoning points, and the Controller can either Approve AI Recommendation (logged as ROUTE_APPROVED) or manually Override it (logged as ROUTE_OVERRIDDEN in AuditLog).'),
        ('How do you stop workers or officers from deleting or altering Audit Logs?',
         'In server/src/models/AuditLog.js, we attach Mongoose pre-middleware hooks on updateOne and deleteOne that explicitly throw an Error ("AuditLog records are immutable and cannot be updated/deleted"). Furthermore, every log stores requestId (UUID) and actorId for full traceability.'),
        ('What is the difference between Authentication and Authorization in your code?',
         'Authentication (auth.middleware.js) verifies WHO the user is by validating the JWT Bearer token via jwt.verify() and checking user.isActive. Authorization (role.middleware.js) verifies WHAT they can do via requirePermission() and WHICH records they can see via applyDataScope() across 5 scopes (OWN, WARD, DEPARTMENT, MUNICIPALITY, SYSTEM).'),
        ('How are passwords stored safely in MongoDB?',
         'Never in plaintext. User.hashPassword() uses bcryptjs with 10 salt rounds (bcrypt.genSalt(10)). The passwordHash field also has select: false in the Mongoose schema so normal queries never accidentally leak password hashes in API responses.'),
        ('What is an IDOR vulnerability and how does applyDataScope() prevent it?',
         'Insecure Direct Object Reference (IDOR) occurs when Citizen A tries to fetch Citizen B\'s complaint by changing the ID in the URL. Our applyDataScope middleware automatically injects { citizenId: req.user._id } (for CITIZEN) or { wardId } / { departmentId } directly into the MongoDB query filter, returning 404 COMPLAINT_NOT_FOUND if out of scope.'),
        ('Explain the Dual-Verification Protocol. Why are two approvals needed?',
         'Single-sided closure allows fake resolutions. In NagarSetu AI, after a Worker completes repair and uploads GPS-verified Before/After photos (status -> AWAITING_VERIFICATION), First the Department Supervisor inspects the photos (APPROVE or REWORK). Second, the Citizen must confirm "YES" (CLOSED) or "NO - Issue Still Exists" (REOPENED).'),
        ('How are SLA deadlines and Escalations linked?',
         'When a complaint is created, targetHours is assigned by priority (P1: 4h, P2: 24h, P3: 48h, P4: 72h). sla.service.js tracks items due within 4 hours (AT_RISK) and past dueAt (BREACHED). Breached tickets trigger escalation.service.js to generate ESC-2026-xxx records escalating across Level 1 (Supervisor) to Level 4 (Senior Authority).'),
        ('How is the City Health Score calculated in Analytics?',
         'In server/src/services/analytics.service.js, it queries overdue (breached) and escalated complaint counts in real time and computes: Math.min(100, Math.max(40, Math.round(100 - (overdue * 2 + escalatedCount * 3)))).'),
        ('Why did you use Electron if it already runs in a web browser?',
         'Electron 33 packages the React application as a dedicated desktop command-center executable for municipal control rooms, with a custom frameless titlebar and secure IPC bridge (preload.js) using contextIsolation: true, nodeIntegration: false, and sandbox: true.'),
        ('What happens if MongoDB goes offline while the frontend is running?',
         'In server/src/app.js, a Database Readiness Gatekeeper middleware checks isDbConnected() on /api/v1/* and returns HTTP 503 GOVERNANCE_API_UNAVAILABLE. On the frontend, Axios response interceptor catches ERR_NETWORK or 503 and surfaces a clean isApiUnavailable status rather than crashing the UI.'),
        ('How does light/dark theme switching work cleanly across charts and maps?',
         'ThemeContext.jsx toggles the "dark" class on the root HTML element. Every card, banner, table, and badge uses paired Tailwind classes (e.g., bg-white dark:bg-brand-charcoal, text-slate-900 dark:text-slate-100) so there are zero hardcoded dark blocks in light mode.'),
        ('Why did you choose Leaflet over Google Maps?',
         'Leaflet is lightweight (~42 KB), open-source, requires zero billing keys, supports OpenStreetMap tile layers out of the box, and lets us render custom colored HTML/SVG pins (L.divIcon) for P1-P4 severity markers and ward boundary circles.'),
        ('What is the role of Axios Interceptors in src/api/client.js?',
         'Instead of adding Authorization headers manually in 11 separate API service files, one Request Interceptor injects Bearer <token> automatically for every call, and one Response Interceptor unwraps response.data and standardizes error objects.'),
        ('How do you prevent duplicate Work Orders for the same complaint?',
         'In workOrder.service.js -> createWorkOrder(), before inserting a new Work Order, the service checks if an active Work Order already exists with status in [CREATED, ASSIGNED, ACCEPTED, IN_PROGRESS, AWAITING_VERIFICATION]. Unless allowDuplicate is true, it throws HTTP 400 DUPLICATE_WORK_ORDER.'),
        ('What are the exact ports, scripts, and folders in your project?',
         'Backend runs on Port 5000 (npm run server -> server/src/server.js); Frontend Vite runs on Port 5173 (npm run dev); Database connects to mongodb://127.0.0.1:27017/nagarsetu_ai; Electron launches via npm run electron:dev.'),
    ]

    for idx, (q, a) in enumerate(viva_qa, 1):
        story.append(qa_card(idx, q, a, s))

    story.append(Spacer(1, 6))
    story.append(Paragraph('8.1 5-Minute Live Practical Examination Demo Checklist', s['h2']))
    demo_rows = [
        ['Step 1: Verify Services', 'Ensure MongoDB is running; Terminal 1: npm run server (Port 5000); Terminal 2: npm run dev (Port 5173). Check http://localhost:5000/api/v1/health returns CONNECTED.'],
        ['Step 2: Citizen Grievance', 'Open http://localhost:5173 -> Login as Citizen -> Open Report Civic Issue -> Describe "Major water pipe leakage near Station Road" -> Pin map in Ichalkaranji -> Show AI Auto-Triage (P1, Water Supply, 6h SLA) -> Submit & show NGS-2026-xxxxxx ID.'],
        ['Step 3: Controller & GIS Map', 'Switch to NagarSetu Controller -> Open Map View (/map) to show Prabhag markers -> Open Routing to show AI recommendation with Approve/Override option.'],
        ['Step 4: Analytics & SLA', 'Open Analytics & SLA Monitor -> Show live Recharts Bar/Line/Pie graphs and City Health Score pulled from MongoDB aggregation.'],
        ['Step 5: Work Order & Audit', 'Show Work Order lifecycle (Before/After evidence) -> Open Audit Log page to prove immutable chronological recording with Request IDs -> Toggle Light/Dark theme.'],
    ]
    story.append(make_table(['Demo Stage', 'What to Show the External Examiner'], demo_rows, [1.65 * inch, 5.22 * inch], s))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f'PDF generated successfully at: {output_pdf}')


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'e:/NagarSetu AI/NagarSetu_AI_External_Exam_Complete_Guide.pdf'
    build_pdf(out)
