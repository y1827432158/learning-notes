# 硬件电路基础习题集

> 配套 [嵌入式之硬件电路基础](./hardware-circuit-basics) 课堂笔记整理，共 25 题。默认隐藏参考答案，可逐题自测并打卡掌握进度。

<ExerciseBoard storage-key="hardware-circuit-exercises-v1" :total="25">

## 习题一：电学基础与无源器件 {#set-1}

<ExerciseItem id="s1-q1" num="01" title="电流符号和单位" review-href="/embedded/hardware-circuit-basics#current-charge">
<template #answer>

- **符号**：$I$
- **单位**：`A`（安培）

</template>
</ExerciseItem>

<ExerciseItem id="s1-q2" num="02" title="电压符号和单位" review-href="/embedded/hardware-circuit-basics#voltage">
<template #answer>

- **符号**：$U$
- **单位**：`V`（伏特）

</template>
</ExerciseItem>

<ExerciseItem id="s1-q3" num="03" title="电阻符号和单位" review-href="/embedded/hardware-circuit-basics#resistance">
<template #answer>

- **符号**：$R$
- **单位**：`Ω`（欧姆）

</template>
</ExerciseItem>

<ExerciseItem id="s1-q4" num="04" title="什么是直流电？什么是交流电？写出各自的英文简称" review-href="/embedded/hardware-circuit-basics#ac-dc">
<template #answer>

- **直流电（DC）**：大小和方向不随时间变化
- **交流电（AC）**：大小和方向随时间周期变化

</template>
</ExerciseItem>

<ExerciseItem id="s1-q5" num="05" title="什么是强电？什么是弱电？" review-href="/embedded/hardware-circuit-basics#safe-voltage">
<template #answer>

- **强电**：传递能量
- **弱电**：传递信号

</template>
</ExerciseItem>

<ExerciseItem id="s1-q6" num="06" title="我国家用电源的电压是多少？国家标准规定的交流、直流安全电压各是多少？" review-href="/embedded/hardware-circuit-basics#safe-voltage">
<template #answer>

- **我国家用电源电压**：`220V`
- **安全电压**：交流 `36V`，直流 `24V`

</template>
</ExerciseItem>

<ExerciseItem id="s1-q7" num="07" title="欧姆定律" review-href="/embedded/hardware-circuit-basics#ohms-law">
<template #answer>

$$
I = \frac{U}{R}
$$

</template>
</ExerciseItem>

<ExerciseItem id="s1-q8" num="08" title="功率的单位以及计算公式" review-href="/embedded/hardware-circuit-basics#power-calc">
<template #answer>

- **单位**：`W`（瓦特）
- **公式**：$P = U \times I$

</template>
</ExerciseItem>

<ExerciseItem id="s1-q9" num="09" title="热量（能量）的单位以及计算公式（焦耳定律）" review-href="/embedded/hardware-circuit-basics#joule-law">
<template #answer>

- **单位**：`J`（焦耳）
- **公式**：$Q = P \times t$

</template>
</ExerciseItem>

<ExerciseItem id="s1-q10" num="10" title="购买电阻器应该关注哪些参数" review-href="/embedded/hardware-circuit-basics#resistor-params">
<template #answer>

1. 阻值
2. 功率
3. 精度

</template>
</ExerciseItem>

<ExerciseItem id="s1-q11" num="11" title="读出如下电阻的值" score="20 分" review-href="/embedded/hardware-circuit-basics#resistor-reading">

![贴片电阻读数题图](./images/01-01.webp)

<template #answer>

从左到右依次为：

1. `103`：`10000Ω = 10KΩ`
2. `1002`：`10000Ω = 10KΩ`
3. `R10`：`0.1Ω`
4. `3R40`：`3.4Ω`

</template>
</ExerciseItem>

<ExerciseItem id="s1-q12" num="12" title="电容器的功能" review-href="/embedded/hardware-circuit-basics#capacitor-features">
<template #answer>

充电、放电；隔直、通交。

</template>
</ExerciseItem>

<ExerciseItem id="s1-q13" num="13" title="购买电容器要关注哪些参数" review-href="/embedded/hardware-circuit-basics#capacitor-params">
<template #answer>

1. 容量
2. 耐压值
3. 容差

</template>
</ExerciseItem>

<ExerciseItem id="s1-q14" num="14" title="读出如下电容的容量" review-href="/embedded/hardware-circuit-basics#capacitor-reading">

![电容容量读数题图](./images/01-02.webp)

<template #answer>

从左到右依次为：

1. `104`：`100000pF = 100nF = 0.1μF`
2. `100 35V`：`100μF`

</template>
</ExerciseItem>

<ExerciseItem id="s1-q15" num="15" title="计算下面三个点的电压" score="10 分" review-href="/embedded/hardware-circuit-basics#series-parallel">

![三点电压计算电路图](./images/01-03.webp)

<template #answer>

- **A 点**：`2V`
- **B 点**：`0V`
- **C 点**：`0V`

</template>
</ExerciseItem>

## 习题二：半导体器件与电路计算 {#set-2}

<ExerciseItem id="s2-q1" num="01" title="继电器的作用" review-href="/embedded/hardware-circuit-basics#relay-function">
<template #answer>

开关，小电流控制大电流。

</template>
</ExerciseItem>

<ExerciseItem id="s2-q2" num="02" title="二极管有什么特点" review-href="/embedded/hardware-circuit-basics#diode-features">
<template #answer>

单向导通。

</template>
</ExerciseItem>

<ExerciseItem id="s2-q3" num="03" title="什么是 N 型半导体，什么是 P 型半导体" review-href="/embedded/hardware-circuit-basics#diode-principle">
<template #answer>

- **N 型**：掺杂了磷原子的硅晶体，带负电
- **P 型**：掺杂了硼原子的硅晶体，带正电

</template>
</ExerciseItem>

<ExerciseItem id="s2-q4" num="04" title="三极管有什么功能" review-href="/embedded/hardware-circuit-basics#bjt-function">
<template #answer>

开关、放大。

</template>
</ExerciseItem>

<ExerciseItem id="s2-q5" num="05" title="三极管的三个极" review-href="/embedded/hardware-circuit-basics#bjt-structure">
<template #answer>

- **基极**：`b`
- **集电极**：`c`
- **发射极**：`e`

</template>
</ExerciseItem>

<ExerciseItem id="s2-q6" num="06" title="NPN 型三极管和 PNP 型三极管，导通条件分别是什么，电流方向分别是什么" review-href="/embedded/hardware-circuit-basics#bjt-structure">
<template #answer>

- **NPN**：基极接高电平导通，电流方向从集电极、基极到发射极
- **PNP**：基极接低电平导通，电流方向从发射极到集电极、基极

</template>
</ExerciseItem>

<ExerciseItem id="s2-q7" num="07" title="金属氧化物场效应晶体管的三个极" review-href="/embedded/hardware-circuit-basics#mosfet-structure">
<template #answer>

- **栅极**：`g`
- **漏极**：`d`
- **源极**：`s`

</template>
</ExerciseItem>

<ExerciseItem id="s2-q8" num="08" title="NMOS 和 PMOS 的导通条件是什么，电流方向分别是什么" review-href="/embedded/hardware-circuit-basics#mosfet-structure">
<template #answer>

- **NMOS**：栅极接高电平导通，电流方向从漏极到源极
- **PMOS**：栅极接低电平导通，电流方向从源极到漏极

</template>
</ExerciseItem>

<ExerciseItem id="s2-q9" num="09" title="现有 LED，工作电压 2V，工作电流 10mA，有 5V 电源供电，点亮该 LED 需要串联多大的电阻？" review-href="/embedded/hardware-circuit-basics#normal-resistor-app">
<template #answer>

$$
R = \frac{5\text{V} - 2\text{V}}{10\text{mA}} = \frac{3\text{V}}{0.01\text{A}} = 300\,\Omega
$$

</template>
</ExerciseItem>

<ExerciseItem id="s2-q10" num="10" title="写出以下符号对应的半导体器件" review-href="/embedded/hardware-circuit-basics#semiconductors">

![半导体器件符号识别题图](./images/02-01.webp)

<template #answer>

从左到右依次为：

1. NPN 型三极管
2. PNP 型三极管
3. N 沟道 MOS
4. P 沟道 MOS
5. 二极管

</template>
</ExerciseItem>

</ExerciseBoard>
