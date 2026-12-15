// Complex numbers in C++, with the same rules and the same digits as lib.js.
// The parser is the same hand written scan as the page: no eval anywhere.
// One command per line on stdin, one plain text line out.
#include <cmath>
#include <cstddef>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

struct Z {
    double re = 0.0;
    double im = 0.0;
};

const char* FAIL = "INVALID_INPUT";

double clean(double x) { return std::fabs(x) < 1e-12 ? 0.0 : x; }

std::string numStr(double x) {
    if (!std::isfinite(x)) return "-";
    if (x == std::trunc(x) && std::fabs(x) < 1e15) {
        return std::to_string(static_cast<long long>(x));
    }
    long long n = static_cast<long long>(std::floor(std::fabs(x) * 10000.0 + 0.5));
    std::string s = std::to_string(n);
    if (s.size() < 5) s.insert(0, 5 - s.size(), '0');
    s = s.substr(0, s.size() - 4) + "." + s.substr(s.size() - 4);
    while (!s.empty() && s.back() == '0') s.pop_back();
    if (!s.empty() && s.back() == '.') s.pop_back();
    return ((x < 0 && n != 0) ? "-" : "") + s;
}

std::string num6(double x) {
    long long n = static_cast<long long>(std::floor(std::fabs(x) * 1000000.0 + 0.5));
    std::string s = std::to_string(n);
    if (s.size() < 7) s.insert(0, 7 - s.size(), '0');
    s = s.substr(0, s.size() - 6) + "." + s.substr(s.size() - 6);
    return ((x < 0 && n != 0) ? "-" : "") + s;
}

double round4(double x) {
    const double r = std::floor(x * 10000.0 + 0.5) / 10000.0;
    return r == 0.0 ? 0.0 : r;
}

bool parseNumber(const std::string& token, double& out) {
    try {
        std::size_t used = 0;
        const double v = std::stod(token, &used);
        if (used != token.size() || !std::isfinite(v)) return false;
        out = v;
        return true;
    } catch (const std::exception&) {
        return false;
    }
}

bool parse(const std::string& text, Z& out) {
    std::string s;
    for (char c : text) {
        if (c == ' ' || c == '\t' || c == '\n' || c == '\r') continue;
        s += c;
    }
    std::string fixed;
    for (std::size_t i = 0; i < s.size();) {
        if (s.compare(i, 3, "\u2212") == 0) { fixed += '-'; i += 3; continue; }
        char c = s[i];
        if (c == 'j' || c == 'J') c = 'i';
        fixed += c;
        i += 1;
    }
    s = fixed;
    if (s.empty()) return false;
    for (char c : s) {
        const bool ok = (c >= '0' && c <= '9') || c == 'e' || c == 'E' || c == '.' || c == '+' || c == '-' || c == 'i';
        if (!ok) return false;
    }
    std::vector<std::string> terms;
    std::string cur;
    for (char c : s) {
        if ((c == '+' || c == '-') && !cur.empty() && cur.back() != 'e' && cur.back() != 'E') {
            terms.push_back(cur);
            cur = std::string(1, c);
        } else {
            cur += c;
        }
    }
    if (!cur.empty()) terms.push_back(cur);
    double re = 0.0, im = 0.0;
    bool seenRe = false, seenIm = false;
    for (const std::string& term : terms) {
        if (!term.empty() && term.back() == 'i') {
            if (seenIm) return false;
            const std::string body = term.substr(0, term.size() - 1);
            double v = 0.0;
            if (body.empty() || body == "+") {
                v = 1.0;
            } else if (body == "-") {
                v = -1.0;
            } else if (!parseNumber(body, v)) {
                return false;
            }
            im = v;
            seenIm = true;
        } else {
            if (seenRe) return false;
            double n = 0.0;
            if (!parseNumber(term, n)) return false;
            re = n;
            seenRe = true;
        }
    }
    out.re = re;
    out.im = im;
    return true;
}

Z add(const Z& a, const Z& b) { return Z{a.re + b.re, a.im + b.im}; }
Z sub(const Z& a, const Z& b) { return Z{a.re - b.re, a.im - b.im}; }
Z mul(const Z& a, const Z& b) {
    return Z{a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re};
}
bool div(const Z& a, const Z& b, Z& out) {
    const double d = b.re * b.re + b.im * b.im;
    if (d == 0.0) return false;
    out.re = (a.re * b.re + a.im * b.im) / d;
    out.im = (a.im * b.re - a.re * b.im) / d;
    return true;
}
Z conj(const Z& a) { return Z{a.re, -a.im}; }
double mod(const Z& a) { return std::sqrt(a.re * a.re + a.im * a.im); }
bool argDeg(const Z& a, double& out) {
    if (a.re == 0.0 && a.im == 0.0) return false;
    out = std::atan2(a.im, a.re) * 180.0 / M_PI;
    return true;
}
Z fromPolar(double r, double deg) {
    const double t = deg * M_PI / 180.0;
    return Z{clean(r * std::cos(t)), clean(r * std::sin(t))};
}
bool power(const Z& a, double n, Z& out) {
    if (std::floor(n) != n) return false;
    if (a.re == 0.0 && a.im == 0.0) {
        if (n > 0) { out = Z{0.0, 0.0}; return true; }
        if (n == 0) { out = Z{1.0, 0.0}; return true; }
        return false;
    }
    const double r = std::pow(mod(a), n);
    const double t = std::atan2(a.im, a.re) * n;
    out = Z{clean(r * std::cos(t)), clean(r * std::sin(t))};
    return true;
}
bool roots(const Z& a, double n, std::vector<Z>& out) {
    if (n < 1 || std::floor(n) != n || n > 1000) return false;
    if (a.re == 0.0 && a.im == 0.0) { out.assign(1, Z{0.0, 0.0}); return true; }
    const double r = std::pow(mod(a), 1.0 / n);
    const double base = std::atan2(a.im, a.re);
    out.clear();
    for (long long k = 0; k < static_cast<long long>(n); ++k) {
        const double t = (base + 2.0 * M_PI * static_cast<double>(k)) / n;
        out.push_back(Z{clean(r * std::cos(t)), clean(r * std::sin(t))});
    }
    return true;
}
bool iPower(double n, Z& out) {
    if (std::floor(n) != n) return false;
    long long m = static_cast<long long>(n) % 4;
    if (m < 0) m += 4;
    const Z table[4] = {Z{1.0, 0.0}, Z{0.0, 1.0}, Z{-1.0, 0.0}, Z{0.0, -1.0}};
    out = table[m];
    return true;
}

std::string fmt(const Z& z) {
    const double re = round4(z.re), im = round4(z.im);
    if (im == 0.0) return numStr(re);
    const std::string ims = (std::fabs(im) == 1.0 ? std::string() : numStr(std::fabs(im))) + "i";
    if (re == 0.0) return (im < 0 ? std::string("\u2212") : std::string()) + ims;
    return numStr(re) + (im < 0 ? std::string(" \u2212 ") : std::string(" + ")) + ims;
}

std::vector<std::string> split(const std::string& line) {
    std::istringstream in(line);
    std::vector<std::string> parts;
    std::string token;
    while (in >> token) parts.push_back(token);
    return parts;
}

Z complexOf(const std::string& token) {
    Z z;
    if (!parse(token, z)) throw std::invalid_argument(FAIL);
    return z;
}

double whole(const std::string& token) {
    double n = 0.0;
    if (!parseNumber(token, n) || std::floor(n) != n) throw std::invalid_argument(FAIL);
    return n;
}

std::string run(const std::string& line) {
    const std::vector<std::string> parts = split(line);
    if (parts.empty()) return "";
    const std::string& cmd = parts[0];
    if (cmd == "add" || cmd == "sub" || cmd == "mul" || cmd == "div") {
        const Z a = complexOf(parts.at(1)), b = complexOf(parts.at(2));
        if (cmd == "add") return "OK " + fmt(add(a, b));
        if (cmd == "sub") return "OK " + fmt(sub(a, b));
        if (cmd == "mul") return "OK " + fmt(mul(a, b));
        Z out;
        if (!div(a, b, out)) throw std::invalid_argument(FAIL);
        return "OK " + fmt(out);
    }
    if (cmd == "conj") return "OK " + fmt(conj(complexOf(parts.at(1))));
    if (cmd == "mod") return "OK " + num6(mod(complexOf(parts.at(1))));
    if (cmd == "arg") {
        double a = 0.0;
        if (!argDeg(complexOf(parts.at(1)), a)) throw std::invalid_argument(FAIL);
        return "OK " + num6(a);
    }
    if (cmd == "polar") {
        double r = 0.0, deg = 0.0;
        if (!parseNumber(parts.at(1), r) || !parseNumber(parts.at(2), deg)) throw std::invalid_argument(FAIL);
        return "OK " + fmt(fromPolar(r, deg));
    }
    if (cmd == "pow") {
        Z out;
        if (!power(complexOf(parts.at(1)), whole(parts.at(2)), out)) throw std::invalid_argument(FAIL);
        return "OK " + fmt(out);
    }
    if (cmd == "roots") {
        std::vector<Z> out;
        if (!roots(complexOf(parts.at(1)), whole(parts.at(2)), out)) throw std::invalid_argument(FAIL);
        std::string joined;
        for (std::size_t i = 0; i < out.size(); ++i) {
            if (i) joined += "; ";
            joined += fmt(out[i]);
        }
        return "OK " + joined;
    }
    if (cmd == "ipow") {
        Z out;
        if (!iPower(whole(parts.at(1)), out)) throw std::invalid_argument(FAIL);
        return "OK " + fmt(out);
    }
    throw std::invalid_argument("UNKNOWN_COMMAND " + cmd);
}

}  // namespace

int main(int argc, char** argv) {
    if (argc > 1) {
        std::string joined;
        for (int i = 1; i < argc; ++i) {
            if (i > 1) joined += " ";
            joined += argv[i];
        }
        try {
            const std::string out = run(joined);
            if (!out.empty()) std::cout << out << "\n";
        } catch (const std::exception& error) {
            std::cout << "ERROR " << error.what() << "\n";
        }
        return 0;
    }
    std::string line;
    while (std::getline(std::cin, line)) {
        if (line.find_first_not_of(" \t\r\n") == std::string::npos) continue;
        try {
            const std::string out = run(line);
            if (!out.empty()) std::cout << out << "\n";
        } catch (const std::exception& error) {
            std::cout << "ERROR " << error.what() << "\n";
        }
    }
    return 0;
}
