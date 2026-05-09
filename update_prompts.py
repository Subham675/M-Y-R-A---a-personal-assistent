content = open('agent.py', 'r', encoding='utf-8').read()
# Fix tabs to spaces
content = content.replace('\t', '    ')
open('agent.py', 'w', encoding='utf-8').write(content)
print("Fixed!")