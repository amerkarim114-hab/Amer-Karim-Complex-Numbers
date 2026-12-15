"""Complex numbers in Python, with the same rules and the same digits as lib.js.

The parser is the same hand written scan as the page: no eval anywhere. One command
per line on stdin, one plain text line out, so verify.py can compare exactly.
"""
import math
import sys

FAIL = 'INVALID_INPUT'
ALLOWED = set('0123456789eE.+-i')


def clean(x):
    return 0.0 if abs(x) < 1e-12 else x


def num_str(x):
    if not math.isfinite(x):
        return '-'
    if x == math.trunc(x) and abs(x) < 1e15:
        return str(int(x))
    n = math.floor(abs(x) * 10000 + 0.5)
    s = str(int(n)).rjust(5, '0')
    s = s[:-4] + '.' + s[-4:]
    s = s.rstrip('0').rstrip('.')
    return ('-' if (x < 0 and n != 0) else '') + s


def round4(x):
    r = math.floor(x * 10000 + 0.5) / 10000
    return 0.0 if r == 0 else r


def parse(text):
    s = str(text if text is not None else '').replace('\u2212', '-')
    s = ''.join(s.split()).replace('j', 'i').replace('J', 'i')
    if s == '':
        return None
    if any(c not in ALLOWED for c in s):
        return None
    terms, cur = [], ''
    for ch in s:
        if ch in '+-' and cur != '' and not cur[-1] in 'eE':
            terms.append(cur)
            cur = ch
        else:
            cur += ch
    if cur:
        terms.append(cur)
    re = im = 0.0
    seen_re = seen_im = False
    for term in terms:
        if term.endswith('i'):
            if seen_im:
                return None
            body = term[:-1]
            if body in ('', '+'):
                v = 1.0
            elif body == '-':
                v = -1.0
            else:
                try:
                    v = float(body)
                except ValueError:
                    return None
            if not math.isfinite(v):
                return None
            im = v
            seen_im = True
        else:
            try:
                n = float(term)
            except ValueError:
                return None
            if not math.isfinite(n):
                return None
            if seen_re:
                return None
            re = n
            seen_re = True
    return {'re': re, 'im': im}


def add(a, b):
    return {'re': a['re'] + b['re'], 'im': a['im'] + b['im']}


def sub(a, b):
    return {'re': a['re'] - b['re'], 'im': a['im'] - b['im']}


def mul(a, b):
    return {'re': a['re'] * b['re'] - a['im'] * b['im'],
            'im': a['re'] * b['im'] + a['im'] * b['re']}


def div(a, b):
    d = b['re'] * b['re'] + b['im'] * b['im']
    if d == 0:
        return None
    return {'re': (a['re'] * b['re'] + a['im'] * b['im']) / d,
            'im': (a['im'] * b['re'] - a['re'] * b['im']) / d}


def conj(a):
    return {'re': a['re'], 'im': -a['im']}


def mod(a):
    return math.sqrt(a['re'] * a['re'] + a['im'] * a['im'])


def arg_deg(a):
    if a['re'] == 0 and a['im'] == 0:
        return None
    return math.atan2(a['im'], a['re']) * 180 / math.pi


def from_polar(r, deg):
    t = deg * math.pi / 180
    return {'re': clean(r * math.cos(t)), 'im': clean(r * math.sin(t))}


def power(a, n):
    if math.floor(n) != n:
        return None
    if a['re'] == 0 and a['im'] == 0:
        if n > 0:
            return {'re': 0.0, 'im': 0.0}
        return {'re': 1.0, 'im': 0.0} if n == 0 else None
    r = math.pow(mod(a), n)
    t = math.atan2(a['im'], a['re']) * n
    return {'re': clean(r * math.cos(t)), 'im': clean(r * math.sin(t))}


def roots(a, n):
    if n < 1 or math.floor(n) != n or n > 1000:
        return None
    if a['re'] == 0 and a['im'] == 0:
        return [{'re': 0.0, 'im': 0.0}]
    r = math.pow(mod(a), 1 / n)
    base = math.atan2(a['im'], a['re'])
    out = []
    for k in range(int(n)):
        t = (base + 2 * math.pi * k) / n
        out.append({'re': clean(r * math.cos(t)), 'im': clean(r * math.sin(t))})
    return out


def i_power(n):
    if math.floor(n) != n:
        return None
    return [{'re': 1.0, 'im': 0.0}, {'re': 0.0, 'im': 1.0},
            {'re': -1.0, 'im': 0.0}, {'re': 0.0, 'im': -1.0}][int(n) % 4]


def fmt(z):
    re, im = round4(z['re']), round4(z['im'])
    if im == 0:
        return num_str(re)
    ims = ('' if abs(im) == 1 else num_str(abs(im))) + 'i'
    if re == 0:
        return ('\u2212' if im < 0 else '') + ims
    return num_str(re) + (' \u2212 ' if im < 0 else ' + ') + ims


def number6(x):
    n = math.floor(abs(x) * 1000000 + 0.5)
    s = str(int(n)).rjust(7, '0')
    out = s[:-6] + '.' + s[-6:]
    return ('-' if (x < 0 and n != 0) else '') + out


def complex_of(token):
    z = parse(token)
    if z is None:
        raise ValueError(FAIL)
    return z


def whole(token):
    try:
        n = float(token)
    except ValueError:
        raise ValueError(FAIL)
    if not math.isfinite(n) or math.floor(n) != n:
        raise ValueError(FAIL)
    return n


def run(line):
    parts = line.split()
    cmd = parts[0]
    if cmd in ('add', 'sub', 'mul', 'div'):
        r = {'add': add, 'sub': sub, 'mul': mul, 'div': div}[cmd](complex_of(parts[1]), complex_of(parts[2]))
        if r is None:
            raise ValueError(FAIL)
        return 'OK ' + fmt(r)
    if cmd == 'conj':
        return 'OK ' + fmt(conj(complex_of(parts[1])))
    if cmd == 'mod':
        return 'OK ' + number6(mod(complex_of(parts[1])))
    if cmd == 'arg':
        a = arg_deg(complex_of(parts[1]))
        if a is None:
            raise ValueError(FAIL)
        return 'OK ' + number6(a)
    if cmd == 'polar':
        try:
            r, deg = float(parts[1]), float(parts[2])
        except ValueError:
            raise ValueError(FAIL)
        if not math.isfinite(r) or not math.isfinite(deg):
            raise ValueError(FAIL)
        return 'OK ' + fmt(from_polar(r, deg))
    if cmd == 'pow':
        r = power(complex_of(parts[1]), whole(parts[2]))
        if r is None:
            raise ValueError(FAIL)
        return 'OK ' + fmt(r)
    if cmd == 'roots':
        r = roots(complex_of(parts[1]), whole(parts[2]))
        if r is None:
            raise ValueError(FAIL)
        return 'OK ' + '; '.join(fmt(z) for z in r)
    if cmd == 'ipow':
        return 'OK ' + fmt(i_power(whole(parts[1])))
    raise ValueError('UNKNOWN_COMMAND ' + cmd)


def main(argv):
    lines = [' '.join(argv)] if argv else sys.stdin.read().splitlines()
    for line in lines:
        if not line.strip():
            continue
        try:
            print(run(line.strip()))
        except ValueError as error:
            print('ERROR ' + str(error))


if __name__ == '__main__':
    main(sys.argv[1:])
