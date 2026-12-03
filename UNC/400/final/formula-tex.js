'use strict';

// Parallel to the formula card titles in the chapter data and exam reference.
window.StudyFormulae = (() => {
  const t = String.raw;
  const sampleMean = t`\bar x=\frac{1}{n}\sum_{i=1}^n x_i,\qquad \bar x_w=\frac{\sum_i w_i x_i}{\sum_i w_i}`;
  const sampleSpread = t`s^2=\frac{\sum_i(x_i-\bar x)^2}{n-1},\qquad s=\sqrt{s^2}`;
  const sampleAssociation = t`s_{xy}=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{n-1},\qquad r=\frac{s_{xy}}{s_xs_y}`;
  const eventRules = t`\begin{aligned}P(A^c)&=1-P(A)\\ P(A\cup B)&=P(A)+P(B)-P(A\cap B)\end{aligned}`;
  const multiplication = t`\begin{aligned}P(A\mid B)&=\frac{P(A\cap B)}{P(B)}\\ P(A\cap B)&=P(A\mid B)P(B)=P(B\mid A)P(A)\end{aligned}`;
  const partition = t`P(B)=\sum_i P(A_i\cap B)=\sum_i P(B\mid A_i)P(A_i)`;
  const bayes = t`P(A_i\mid B)=\frac{P(B\mid A_i)P(A_i)}{\sum_j P(B\mid A_j)P(A_j)}`;
  const linearTransform = t`\begin{aligned}\mathbb E[aX+b]&=a\mathbb E[X]+b\\\operatorname{Var}(aX+b)&=a^2\operatorname{Var}(X)\\\operatorname{SD}(aX+b)&=|a|\operatorname{SD}(X)\end{aligned}`;
  const bernoulli = t`P(X=1)=p,\qquad \mathbb E[X]=p,\qquad\operatorname{Var}(X)=p(1-p)`;
  const geometric = t`\begin{aligned}P(X=k)&=(1-p)^{k-1}p\\ P(X\le k)&=1-(1-p)^k\\ \mathbb E[X]&=\frac1p,\qquad\operatorname{Var}(X)=\frac{1-p}{p^2}\end{aligned}`;
  const combinations = t`{}_nP_k=\frac{n!}{(n-k)!},\qquad \binom nk=\frac{n!}{k!(n-k)!},\qquad 0!=1`;
  const binomial = t`\begin{aligned}P(X=k)&=\binom nk p^k(1-p)^{n-k}\\ \mathbb E[X]&=np,\qquad \operatorname{Var}(X)=np(1-p)\end{aligned}`;
  const normalPDF = t`f_X(x)=\frac{1}{\sigma\sqrt{2\pi}}\exp\!\left[-\frac{(x-\mu)^2}{2\sigma^2}\right]`;
  const marginal = t`f_X(x)=\sum_y f_{X,Y}(x,y),\qquad f_Y(y)=\sum_x f_{X,Y}(x,y)`;
  const conditionalRV = t`\begin{aligned}f_{Y\mid X}(y\mid x)&=\frac{f_{X,Y}(x,y)}{f_X(x)}\\ \mathbb E[Y\mid X=x]&=\sum_y y f_{Y\mid X}(y\mid x)\end{aligned}`;
  const combined = t`\begin{aligned}\mathbb E[aX+bY]&=a\mathbb E[X]+b\mathbb E[Y]\\\operatorname{Var}(aX+bY)&=a^2\operatorname{Var}(X)+b^2\operatorname{Var}(Y)\\ &\quad+2ab\operatorname{Cov}(X,Y)\end{aligned}`;
  const slope = t`\begin{aligned}\widehat\beta_1&=\frac{\sum_i(x_i-\bar x)(y_i-\bar y)}{\sum_i(x_i-\bar x)^2}=\frac{s_{xy}}{s_x^2}=r\frac{s_y}{s_x}\\\widehat\beta_0&=\bar y-\widehat\beta_1\bar x\end{aligned}`;
  const sums = t`\begin{aligned}\mathrm{SST}&=\sum_i(y_i-\bar y)^2\\ \mathrm{SSE}&=\sum_i(\widehat y_i-\bar y)^2\\ \mathrm{SSR}&=\sum_i\widehat u_i^2\\ \mathrm{SST}&=\mathrm{SSE}+\mathrm{SSR}\end{aligned}`;
  const goodness = t`R^2=\frac{\mathrm{SSE}}{\mathrm{SST}}=1-\frac{\mathrm{SSR}}{\mathrm{SST}},\qquad R^2_{\mathrm{simple}}=r^2`;
  const omitted = t`\widehat\beta_{1,\mathrm{short}}-\widehat\beta_{1,\mathrm{long}}=\widehat\beta_{2,\mathrm{long}}\widehat\delta_{1,\mathrm{aux}}`;
  const slopeSE = t`\operatorname{SE}(\widehat\beta_1)=\frac{\widehat\sigma_u}{\sqrt{\sum_i(x_i-\bar x)^2}}=\frac{\widehat\sigma_u}{\sqrt{(n-1)s_x^2}}`;
  const meanTest = t`t=\frac{\bar x-\mu_0}{\tfrac{s}{\sqrt n}},\qquad \mathrm{df}=n-1`;
  const propTest = t`z=\frac{\widehat p-p_0}{\sqrt{\frac{p_0(1-p_0)}{n}}}`;
  const coefficientTest = t`t=\frac{\widehat\beta_j-a_j}{\operatorname{SE}(\widehat\beta_j)},\qquad \mathrm{df}=n-k-1`;

  const chapter = {
    '01': [sampleMean, sampleSpread, t`\begin{aligned}\mathrm{IQR}&=Q_3-Q_1\\ L&=Q_1-1.5\,\mathrm{IQR},\qquad U=Q_3+1.5\,\mathrm{IQR}\end{aligned}`, sampleAssociation, t`\widehat y=b_0+b_1x`],
    '02': [eventRules, multiplication, partition, t`P(A\cap B)=P(A)P(B)`, bayes],
    '03': [t`\begin{aligned}f_X(x)&=P(X=x)\\F_X(x)&=\sum_{y\le x}f_X(y)\\ f_X(x)&=F_X(x)-F_X(x^-)\end{aligned}`, t`\begin{aligned}\mathbb E[g(X)]&=\sum_xg(x)f_X(x)\\\operatorname{Var}(X)&=\mathbb E[X^2]-\mathbb E[X]^2\end{aligned}`, linearTransform, bernoulli, geometric, combinations, binomial],
    '04': [t`\begin{aligned}\int_{-\infty}^\infty f_X(t)\,\mathrm dt&=1\\F_X(x)&=\int_{-\infty}^{x} f_X(t)\,\mathrm dt\\P(a\le X\le b)&=F_X(b)-F_X(a)\end{aligned}`, t`f_X(x)=\frac1{b-a},\qquad F_X(x)=\frac{x-a}{b-a}\quad(a\le x\le b)`, t`\begin{aligned}\mathbb E[g(X)]&=\int_{-\infty}^{\infty}g(x)f_X(x)\,\mathrm dx\\\operatorname{Var}(X)&=\mathbb E[X^2]-\mathbb E[X]^2\end{aligned}`, normalPDF, t`z=\frac{x-\mu}{\sigma},\qquad F_X(x)=\Phi(z),\qquad x_p=\mu+\sigma\Phi^{-1}(p)`],
    '05': [marginal, conditionalRV, t`\begin{aligned}\operatorname{Cov}(X,Y)&=\mathbb E[XY]-\mathbb E[X]\mathbb E[Y]\\\rho_{XY}&=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}\end{aligned}`, t`f_{X,Y}(x,y)=f_X(x)f_Y(y)\quad\forall(x,y)`, combined, t`\mathbb E[Y]=\sum_x\mathbb E[Y\mid X=x]f_X(x)`],
    '06': [t`\min_{b_0,b_1}\sum_i(y_i-b_0-b_1x_i)^2`, slope, sums, goodness, t`\widehat\beta_0=\bar y_0,\qquad \widehat\beta_1=\bar y_1-\bar y_0`],
    '07': [t`\Delta\widehat y=\sum_j\widehat\beta_j\Delta x_j`, t`d=\Delta\widehat{\ln y}\quad\Longrightarrow\quad\frac{\widehat y_{\mathrm{new}}-\widehat y_{\mathrm{old}}}{\widehat y_{\mathrm{old}}}=e^d-1`, t`\frac{\partial\widehat y}{\partial x}=\widehat\beta_1+2\widehat\beta_2x,\qquad x^*=-\frac{\widehat\beta_1}{2\widehat\beta_2}`, t`\widehat y(1,x)-\widehat y(0,x)=b_1+b_3x,\qquad \Delta_{\mathrm{slope}}=b_3`, omitted],
    '08': [t`\begin{aligned}\mathbb E[\overline X]&=\mu,\qquad \operatorname{Var}(\overline X)=\frac{\sigma^2}{n}\\\operatorname{SD}(\overline X)&=\frac{\sigma}{\sqrt n},\qquad \operatorname{SE}(\bar x)=\frac{s}{\sqrt n}\end{aligned}`, t`\begin{aligned}n\widehat p&\sim\operatorname{Binomial}(n,p)\\\mathbb E[\widehat p]&=p,\qquad \operatorname{SD}(\widehat p)=\sqrt{\frac{p(1-p)}n}\end{aligned}`, t`Z=\frac{\overline X-\mu}{\tfrac{\sigma}{\sqrt n}}`, slopeSE],
    '09': [t`\bar x\pm z^*\frac{\sigma}{\sqrt n}`, t`\bar x\pm t^*\frac{s}{\sqrt n},\qquad\mathrm{df}=n-1`, t`\widehat p\pm t^*\sqrt{\frac{\widehat p(1-\widehat p)}n},\qquad\mathrm{df}=n-1`, t`\widehat\beta_j\pm t^*\operatorname{SE}(\widehat\beta_j),\qquad \mathrm{df}=n-k-1`, t`n_{\min}=\left\lceil\left(\frac{z^*\sigma}{M}\right)^2\right\rceil`],
    '10': [meanTest, propTest, coefficientTest, t`p=2P(T\ge |t_{\mathrm{obs}}|\mid H_0)=P(|T|\ge |t_{\mathrm{obs}}|\mid H_0)`, t`\begin{aligned}[L,U]&=p_0\pm z^*\sqrt{\frac{p_0(1-p_0)}{n}}\\\beta(p_1)&=P(L\le\widehat p\le U\mid p=p_1)\end{aligned}`]
  };

  const exam = [
    [sampleMean, sampleSpread, t`Q_1=P_{25},\qquad \mathrm{median}=P_{50},\qquad Q_3=P_{75},\qquad\mathrm{IQR}=Q_3-Q_1`, sampleAssociation],
    [eventRules, multiplication, partition, bayes, t`\begin{aligned}P(A\cap B)&=P(A)P(B)\\P(A\mid B)&=P(A)\quad (P(B)>0)\end{aligned}`],
    [t`f_X(x)=P(X=x),\qquad F_X(x)=P(X\le x)=\sum_{y\le x}f_X(y)`, t`\begin{aligned}\mu&=\sum_x xf_X(x)\\ \sigma^2&=\mathbb E[(X-\mu)^2]=\mathbb E[X^2]-\mu^2\\\operatorname{SD}(X)&=\sqrt{\operatorname{Var}(X)}\end{aligned}`, linearTransform, bernoulli, geometric, combinations, binomial],
    [t`\begin{aligned}F_X(x)&=\int_{-\infty}^{x}f_X(t)\,\mathrm dt\\ P(a\le X\le b)&=\int_a^b f_X(x)\,\mathrm dx=F_X(b)-F_X(a)\end{aligned}`, t`\begin{aligned}\mu&=\int_{-\infty}^{\infty} xf_X(x)\,\mathrm dx\\\operatorname{Var}(X)&=\int_{-\infty}^{\infty}(x-\mu)^2 f_X(x)\,\mathrm dx=\mathbb E[X^2]-\mu^2\end{aligned}`, t`f_X(x)=\begin{cases}\frac1{b-a}&a\le x\le b\\0&\text{otherwise}\end{cases}`, t`\begin{aligned}${normalPDF}\\[3pt] Z=\frac{X-\mu}{\sigma}\end{aligned}`],
    [t`\begin{aligned}f_{X,Y}(x,y)&=P(X=x,Y=y)\\f_X(x)&=\sum_y f_{X,Y}(x,y),\quad f_Y(y)=\sum_x f_{X,Y}(x,y)\\X\perp Y&\iff f_{X,Y}(x,y)=f_X(x)f_Y(y)\quad\forall(x,y)\end{aligned}`, conditionalRV, t`\begin{aligned}\operatorname{Cov}(X,Y)&=\mathbb E[(X-\mu_X)(Y-\mu_Y)]\\&=\mathbb E[XY]-\mu_X\mu_Y\end{aligned}`, t`\begin{aligned}\operatorname{Cov}(X,a)&=0\\\operatorname{Cov}(X,X)&=\operatorname{Var}(X)\\\operatorname{Cov}(X,Y)&=\operatorname{Cov}(Y,X)\\\operatorname{Cov}(aX+c,bY+d)&=ab\operatorname{Cov}(X,Y)\\\operatorname{Cov}(X+Y,Z)&=\operatorname{Cov}(X,Z)+\operatorname{Cov}(Y,Z)\end{aligned}`, t`\begin{aligned}\rho_{XY}&=\frac{\operatorname{Cov}(X,Y)}{\sigma_X\sigma_Y}\in[-1,1]\\\operatorname{Corr}(aX+c,bY+d)&=\operatorname{sgn}(ab)\rho_{XY}\end{aligned}`, combined],
    [t`\begin{aligned}y_i&=\beta_0+\sum_j\beta_jx_{ij}+u_i\\\widehat y_i&=\widehat\beta_0+\sum_j\widehat\beta_jx_{ij}\\\widehat u_i&=y_i-\widehat y_i\end{aligned}`, slope, t`\begin{gathered}${sums}\\[4pt]R^2=\frac{\mathrm{SSE}}{\mathrm{SST}}=1-\frac{\mathrm{SSR}}{\mathrm{SST}}\end{gathered}`, t`\begin{array}{c|l}\text{Model}&\text{Change}\\ \hline y\text{ on }x&\Delta\widehat y=b\,\Delta x\\ \ln y\text{ on }x&\%\Delta\widehat y\approx100b\,\Delta x\\ y\text{ on }\ln x&\Delta\widehat y\approx b\,\frac{\%\Delta x}{100}\\ \ln y\text{ on }\ln x&\%\Delta\widehat y\approx b\,(\%\Delta x)\end{array}`, t`\begin{aligned}\widehat y=b_0+b_1x+b_2D+b_3xD&\;\Longrightarrow\;\frac{\partial\widehat y}{\partial x}=b_1+b_3D\\\widehat y=a+bx+cx^2&\;\Longrightarrow\;\frac{\partial\widehat y}{\partial x}=b+2cx,\quad x^*=-\frac{b}{2c}\end{aligned}`, omitted],
    [t`\begin{aligned}\mathbb E[\widehat\theta]&=\theta,\qquad\mathbb E[\overline X]=\mu\\\operatorname{SD}(\overline X)&=\frac{\sigma}{\sqrt n},\qquad\operatorname{SE}(\bar x)=\frac{s}{\sqrt n}\end{aligned}`, t`\begin{aligned}\mathbb E[\widehat p]&=p\\\operatorname{SD}(\widehat p)&=\sqrt{\frac{p(1-p)}{n}},\qquad\operatorname{SE}(\widehat p)=\sqrt{\frac{\widehat p(1-\widehat p)}{n}}\end{aligned}`, slopeSE, t`Z=\frac{\widehat\theta-\theta}{\operatorname{SD}(\widehat\theta)},\qquad T=\frac{\widehat\theta-\theta}{\operatorname{SE}(\widehat\theta)}`],
    [t`\bar x\pm z_{\tfrac{\alpha}{2}}\frac{\sigma}{\sqrt n}`, t`\bar x\pm t_{n-1,\tfrac{\alpha}{2}}\frac{s}{\sqrt n}`, t`\widehat p\pm t_{n-1,\tfrac{\alpha}{2}}\sqrt{\frac{\widehat p(1-\widehat p)}{n}}`, t`\widehat\beta_j\pm t_{n-k-1,\tfrac{\alpha}{2}}\operatorname{SE}(\widehat\beta_j)`, t`\begin{aligned}m&=c\operatorname{SE}(\widehat\theta)\\n_{p}&\ge\frac{c^2 p^*(1-p^*)}{m^2},\qquad n_\mu\ge\left(\frac{c\sigma}{m}\right)^2\end{aligned}`],
    [meanTest, propTest, coefficientTest, t`\begin{aligned}|t_{\mathrm{obs}}| &> t_{\mathrm{df},\tfrac{\alpha}{2}}\\p&=P(|T|\ge |t_{\mathrm{obs}}|\mid H_0)\\p<\alpha&\iff \theta_0\notin\mathrm{CI}_{1-\alpha}\end{aligned}`, t`\begin{aligned}\alpha&=P(\text{reject }H_0\mid H_0\text{ true})\\ \beta(\theta_1)&=P(\text{fail to reject }H_0\mid\theta=\theta_1)\\ \operatorname{Power}(\theta_1)&=1-\beta(\theta_1)\end{aligned}`]
  ];

  return { chapter, exam };
})();
