# Page snapshot

```yaml
- generic [ref=e2]:
  - generic [ref=e3]:
    - generic [ref=e5]: 
    - heading "ระบบติดตามรถยนต์" [level=1] [ref=e6]
  - generic [ref=e7]:
    - heading "ลงชื่อเข้าใช้งาน" [level=2] [ref=e8]
    - generic [ref=e9]:
      - generic [ref=e10]:
        - generic [ref=e11]: ชื่อผู้ใช้งาน
        - generic [ref=e12]:
          - generic:
            - generic: 
          - textbox "admin" [ref=e13]: wronguser
      - generic [ref=e14]:
        - generic [ref=e15]:
          - generic [ref=e16]: รหัสผ่าน
          - link "ลืมรหัสผ่าน?" [ref=e17] [cursor=pointer]:
            - /url: "#"
        - generic [ref=e18]:
          - generic:
            - generic: 
          - textbox "••••••••" [ref=e19]: wrongpass
      - generic [ref=e20]:
        - generic [ref=e21]: 
        - text: ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง
      - button "เข้าสู่ระบบ" [active] [ref=e22] [cursor=pointer]
```