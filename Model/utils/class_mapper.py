"""
Utility functions for class name and ID conversions
"""

def get_class_names():
    """Return the standard class names mapping for IDs 0-16"""
    return [
        'Person',           # ID 0
        'Head',             # ID 1
        'Face',             # ID 2
        'Glasses',          # ID 3
        'Face-mask-medical',# ID 4
        'Face-guard',       # ID 5
        'Ear',              # ID 6
        'Earmuffs',         # ID 7
        'Hands',            # ID 8
        'Gloves',           # ID 9
        'Foot',             # ID 10
        'Shoes',            # ID 11
        'Safety-vest',      # ID 12
        'Tools',            # ID 13
        'Helmet',           # ID 14
        'Medical-suit',     # ID 15
        'Safety-suit'       # ID 16
    ]

def convert_ids_to_names(ids, class_names=None):
    """Convert a list of class IDs to class names"""
    if class_names is None:
        class_names = get_class_names()
    
    result = []
    for id_val in ids:
        try:
            # Handle both int and string representations
            if isinstance(id_val, str) and id_val.isdigit():
                id_val = int(id_val)
            
            if isinstance(id_val, int) and 0 <= id_val < len(class_names):
                result.append(class_names[id_val])
            elif isinstance(id_val, str) and not id_val.isdigit():
                # Already a class name
                result.append(id_val)
        except (ValueError, TypeError):
            continue
    
    return result

def convert_names_to_ids(names, class_names=None):
    """Convert a list of class names to class IDs"""
    if class_names is None:
        class_names = get_class_names()
    
    result = []
    name_to_id = {name: idx for idx, name in enumerate(class_names)}
    
    for name in names:
        if name in name_to_id:
            result.append(name_to_id[name])
        elif isinstance(name, (int, str)) and str(name).isdigit():
            # Already an ID
            result.append(int(name))
    
    return result