// Complex numbers in Java, with the same rules and the same digits as lib.js.
// The parser is the same hand written scan as the page: no eval anywhere.
// One command per line on stdin, one plain text line out.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;

public final class Logic {

    private static final String FAIL = "INVALID_INPUT";

    private static final class Z {
        double re;
        double im;

        Z(double re, double im) {
            this.re = re;
            this.im = im;
        }
    }

    private static double clean(double x) {
        return Math.abs(x) < 1e-12 ? 0.0 : x;
    }

    private static String numStr(double x) {
        if (!Double.isFinite(x)) {
            return "-";
        }
        if (x == Math.rint(x) && Math.abs(x) < 1e15) {
            return Long.toString((long) x);
        }
        long n = (long) Math.floor(Math.abs(x) * 10000.0 + 0.5);
        String s = Long.toString(n);
        while (s.length() < 5) {
            s = "0" + s;
        }
        s = s.substring(0, s.length() - 4) + "." + s.substring(s.length() - 4);
        while (s.endsWith("0")) {
            s = s.substring(0, s.length() - 1);
        }
        if (s.endsWith(".")) {
            s = s.substring(0, s.length() - 1);
        }
        return ((x < 0 && n != 0) ? "-" : "") + s;
    }

    private static String num6(double x) {
        long n = (long) Math.floor(Math.abs(x) * 1000000.0 + 0.5);
        String s = Long.toString(n);
        while (s.length() < 7) {
            s = "0" + s;
        }
        s = s.substring(0, s.length() - 6) + "." + s.substring(s.length() - 6);
        return ((x < 0 && n != 0) ? "-" : "") + s;
    }

    private static double round4(double x) {
        double r = Math.floor(x * 10000.0 + 0.5) / 10000.0;
        return r == 0.0 ? 0.0 : r;
    }

    private static Double parseNumber(String token) {
        try {
            double v = Double.parseDouble(token);
            if (!Double.isFinite(v)) {
                return null;
            }
            return v;
        } catch (NumberFormatException error) {
            return null;
        }
    }

    private static Z parse(String text) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < text.length(); i += 1) {
            char c = text.charAt(i);
            if (c == ' ' || c == '\t' || c == '\n' || c == '\r') {
                continue;
            }
            if (c == '\u2212') {
                sb.append('-');
                continue;
            }
            if (c == 'j' || c == 'J') {
                c = 'i';
            }
            sb.append(c);
        }
        String s = sb.toString();
        if (s.isEmpty()) {
            return null;
        }
        for (int i = 0; i < s.length(); i += 1) {
            char c = s.charAt(i);
            boolean ok = (c >= '0' && c <= '9') || c == 'e' || c == 'E' || c == '.' || c == '+' || c == '-' || c == 'i';
            if (!ok) {
                return null;
            }
        }
        List<String> terms = new ArrayList<>();
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < s.length(); i += 1) {
            char c = s.charAt(i);
            boolean split = (c == '+' || c == '-') && cur.length() > 0
                    && cur.charAt(cur.length() - 1) != 'e' && cur.charAt(cur.length() - 1) != 'E';
            if (split) {
                terms.add(cur.toString());
                cur.setLength(0);
                cur.append(c);
            } else {
                cur.append(c);
            }
        }
        if (cur.length() > 0) {
            terms.add(cur.toString());
        }
        double re = 0.0;
        double im = 0.0;
        boolean seenRe = false;
        boolean seenIm = false;
        for (String term : terms) {
            if (term.endsWith("i")) {
                if (seenIm) {
                    return null;
                }
                String body = term.substring(0, term.length() - 1);
                double v;
                if (body.isEmpty() || body.equals("+")) {
                    v = 1.0;
                } else if (body.equals("-")) {
                    v = -1.0;
                } else {
                    Double parsed = parseNumber(body);
                    if (parsed == null) {
                        return null;
                    }
                    v = parsed;
                }
                im = v;
                seenIm = true;
            } else {
                Double parsed = parseNumber(term);
                if (parsed == null || seenRe) {
                    return null;
                }
                re = parsed;
                seenRe = true;
            }
        }
        return new Z(re, im);
    }

    private static Z add(Z a, Z b) {
        return new Z(a.re + b.re, a.im + b.im);
    }

    private static Z sub(Z a, Z b) {
        return new Z(a.re - b.re, a.im - b.im);
    }

    private static Z mul(Z a, Z b) {
        return new Z(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    }

    private static Z div(Z a, Z b) {
        double d = b.re * b.re + b.im * b.im;
        if (d == 0.0) {
            return null;
        }
        return new Z((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
    }

    private static Z conj(Z a) {
        return new Z(a.re, -a.im);
    }

    private static double mod(Z a) {
        return Math.sqrt(a.re * a.re + a.im * a.im);
    }

    private static Double argDeg(Z a) {
        if (a.re == 0.0 && a.im == 0.0) {
            return null;
        }
        return Math.atan2(a.im, a.re) * 180.0 / Math.PI;
    }

    private static Z fromPolar(double r, double deg) {
        double t = deg * Math.PI / 180.0;
        return new Z(clean(r * Math.cos(t)), clean(r * Math.sin(t)));
    }

    private static Z power(Z a, double n) {
        if (Math.floor(n) != n) {
            return null;
        }
        if (a.re == 0.0 && a.im == 0.0) {
            if (n > 0) {
                return new Z(0.0, 0.0);
            }
            return n == 0 ? new Z(1.0, 0.0) : null;
        }
        double r = Math.pow(mod(a), n);
        double t = Math.atan2(a.im, a.re) * n;
        return new Z(clean(r * Math.cos(t)), clean(r * Math.sin(t)));
    }

    private static List<Z> roots(Z a, double n) {
        if (n < 1 || Math.floor(n) != n || n > 1000) {
            return null;
        }
        List<Z> out = new ArrayList<>();
        if (a.re == 0.0 && a.im == 0.0) {
            out.add(new Z(0.0, 0.0));
            return out;
        }
        double r = Math.pow(mod(a), 1.0 / n);
        double base = Math.atan2(a.im, a.re);
        for (long k = 0; k < (long) n; k += 1) {
            double t = (base + 2.0 * Math.PI * k) / n;
            out.add(new Z(clean(r * Math.cos(t)), clean(r * Math.sin(t))));
        }
        return out;
    }

    private static Z iPower(double n) {
        if (Math.floor(n) != n) {
            return null;
        }
        int m = (int) (((long) n % 4 + 4) % 4);
        Z[] table = {new Z(1.0, 0.0), new Z(0.0, 1.0), new Z(-1.0, 0.0), new Z(0.0, -1.0)};
        return table[m];
    }

    private static String fmt(Z z) {
        double re = round4(z.re);
        double im = round4(z.im);
        if (im == 0.0) {
            return numStr(re);
        }
        String ims = (Math.abs(im) == 1.0 ? "" : numStr(Math.abs(im))) + "i";
        if (re == 0.0) {
            return (im < 0 ? "\u2212" : "") + ims;
        }
        return numStr(re) + (im < 0 ? " \u2212 " : " + ") + ims;
    }

    private static Z complexOf(String token) {
        Z z = parse(token);
        if (z == null) {
            throw new IllegalArgumentException(FAIL);
        }
        return z;
    }

    private static double whole(String token) {
        Double n = parseNumber(token);
        if (n == null || Math.floor(n) != n) {
            throw new IllegalArgumentException(FAIL);
        }
        return n;
    }

    private static String run(String line) {
        String[] parts = line.trim().split("\\s+");
        String cmd = parts[0];
        if (cmd.equals("add") || cmd.equals("sub") || cmd.equals("mul") || cmd.equals("div")) {
            Z a = complexOf(parts[1]);
            Z b = complexOf(parts[2]);
            if (cmd.equals("add")) {
                return "OK " + fmt(add(a, b));
            }
            if (cmd.equals("sub")) {
                return "OK " + fmt(sub(a, b));
            }
            if (cmd.equals("mul")) {
                return "OK " + fmt(mul(a, b));
            }
            Z q = div(a, b);
            if (q == null) {
                throw new IllegalArgumentException(FAIL);
            }
            return "OK " + fmt(q);
        }
        if (cmd.equals("conj")) {
            return "OK " + fmt(conj(complexOf(parts[1])));
        }
        if (cmd.equals("mod")) {
            return "OK " + num6(mod(complexOf(parts[1])));
        }
        if (cmd.equals("arg")) {
            Double a = argDeg(complexOf(parts[1]));
            if (a == null) {
                throw new IllegalArgumentException(FAIL);
            }
            return "OK " + num6(a);
        }
        if (cmd.equals("polar")) {
            Double r = parseNumber(parts[1]);
            Double deg = parseNumber(parts[2]);
            if (r == null || deg == null) {
                throw new IllegalArgumentException(FAIL);
            }
            return "OK " + fmt(fromPolar(r, deg));
        }
        if (cmd.equals("pow")) {
            Z out = power(complexOf(parts[1]), whole(parts[2]));
            if (out == null) {
                throw new IllegalArgumentException(FAIL);
            }
            return "OK " + fmt(out);
        }
        if (cmd.equals("roots")) {
            List<Z> out = roots(complexOf(parts[1]), whole(parts[2]));
            if (out == null) {
                throw new IllegalArgumentException(FAIL);
            }
            StringBuilder sb = new StringBuilder("OK ");
            for (int i = 0; i < out.size(); i += 1) {
                if (i > 0) {
                    sb.append("; ");
                }
                sb.append(fmt(out.get(i)));
            }
            return sb.toString();
        }
        if (cmd.equals("ipow")) {
            Z out = iPower(whole(parts[1]));
            if (out == null) {
                throw new IllegalArgumentException(FAIL);
            }
            return "OK " + fmt(out);
        }
        throw new IllegalArgumentException("UNKNOWN_COMMAND " + cmd);
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            try {
                System.out.println(run(String.join(" ", args)));
            } catch (IllegalArgumentException error) {
                System.out.println("ERROR " + error.getMessage());
            }
            return;
        }
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String line;
        while ((line = in.readLine()) != null) {
            if (line.trim().isEmpty()) {
                continue;
            }
            try {
                System.out.println(run(line));
            } catch (IllegalArgumentException error) {
                System.out.println("ERROR " + error.getMessage());
            }
        }
    }
}
