# 从零搭建计算机习题集

> 配套 [嵌入式之从零搭建计算机](./computer-from-scratch) 课堂笔记与 Day 01~Day 03 每日一考整理，共 10 题。默认隐藏参考答案，支持逐题自测、进度打卡与知识点一键回跳。

<ExerciseBoard storage-key="computer-from-scratch-exercises-v1" :total="10">

## Day 01：数字电路与逻辑门 {#day-1}

<ExerciseItem id="d1-q1" num="01" title="请写出以下 7 个门电路的名称，并写出其输入输出特性" review-href="/embedded/computer-from-scratch#logic-gates">

![Day 01 七种逻辑门符号识别题图](./images/computer-exercises/day01-gates.webp)

<template #answer>

从左到右依次为：

1. **非门（NOT）**：输入和输出相反
2. **与门（AND）**：有 `0` 出 `0`，全 `1` 出 `1`
3. **或门（OR）**：有 `1` 出 `1`，全 `0` 出 `0`
4. **异或门（XOR）**：相同出 `0`，相异出 `1`
5. **与非门（NAND）**：有 `0` 出 `1`，全 `1` 出 `0`
6. **或非门（NOR）**：有 `1` 出 `0`，全 `0` 出 `1`
7. **异或非门（XNOR）**：相同出 `1`，相异出 `0`

</template>
</ExerciseItem>

## Day 02：计算机组成原理与 ALU {#day-2}

<ExerciseItem id="d2-q1" num="01" title="冯·诺依曼计算机模型的组成部分" review-href="/embedded/computer-from-scratch#von-neumann">
<template #answer>

1. 算术逻辑单元（`ALU`）
2. 控制单元（`CU`）
3. 存储器
4. 输入/输出系统（`I/O`）

</template>
</ExerciseItem>

<ExerciseItem id="d2-q2" num="02" title="现代计算机中的三大总线" review-href="/embedded/computer-from-scratch#three-buses">
<template #answer>

1. 控制总线
2. 地址总线
3. 数据总线

</template>
</ExerciseItem>

<ExerciseItem id="d2-q3" num="03" title="八选一的复用器，选择位需要多少位" review-href="/embedded/computer-from-scratch#alu-design">
<template #answer>

**`3` 位**（$2^3 = 8$，可表示 `000`~`111` 共 8 路选择）。

</template>
</ExerciseItem>

<ExerciseItem id="d2-q4" num="04" title="我们实现的 ALU 有哪些功能" review-href="/embedded/computer-from-scratch#alu-design">
<template #answer>

支持三大类运算：**算术运算、逻辑运算、位移运算**，具体 `Sel` 编码如下：

| `Sel` | 结果 |
| :--- | :--- |
| `000` | `A` |
| `001` | `B` |
| `010` | `A + B` |
| `011` | `A - B` |
| `100` | `A & B` |
| `101` | `A \| B` |
| `110` | `A << B` |
| `111` | `A >> B` |

</template>
</ExerciseItem>

<ExerciseItem id="d2-q5" num="05" title="如图，桶式移位器数据位数设置为 8 bit，shift 输入应是多少位" review-href="/embedded/computer-from-scratch#alu-design">

![8 bit 桶式移位器属性与端口题图](./images/computer-exercises/day02-barrel-shifter.webp)

<template #answer>

**`4` 位**（在 Digital 中，数据位宽设为 `8 bit` 时，`shift` 端口位宽为 `4 bit`）。

</template>
</ExerciseItem>

## Day 03：指令集、控制器与外设寻址 {#day-3}

<ExerciseItem id="d3-q1" num="01" title="数字电路中的 PC 是什么意思" review-href="/embedded/computer-from-scratch#instruction-pc">
<template #answer>

**程序计数器（Program Counter）**，用于保存当前/下一条指令地址并在时钟驱动下顺序递增。

</template>
</ExerciseItem>

<ExerciseItem id="d3-q2" num="02" title="GPIO 是什么意思" review-href="/embedded/computer-from-scratch#gpio-peripheral">
<template #answer>

**通用输入输出（General Purpose Input/Output）**，在单片机中通过外设寄存器进行读写控制。

</template>
</ExerciseItem>

<ExerciseItem id="d3-q3" num="03" title="下图中，已知 en_Data 已经是 1，A 处和 Dev 处的数据为多少时，en 处接收的信号是 1（A 为 4 bit，Dev 为 1 bit）" review-href="/embedded/computer-from-scratch#gpio-peripheral">

![GPIO 寄存器使能译码电路题图](./images/computer-exercises/day03-gpio-enable.webp)

<template #answer>

- **`A`**：`0000`
- **`Dev`**：`1`

**解析**：`en_Data` 已为 `1`，要使末端与门输出 `1`，5 输入或非门必须输出 `1`（即 5 个输入全为 `0`）。因此 `A` 的 4 位 `0~3` 须全为 `0`（`0000`），且 `Dev` 经非门取反后为 `0`，即 `Dev = 1`。

</template>
</ExerciseItem>

<ExerciseItem id="d3-q4" num="04" title="8 bit 指令中 5~7 位为 opcode、4 位为存储设备选择位、0~3 位为数据地址，要将数据内存地址 9 处的数据加载到 A 寄存器，指令应该怎么写" review-href="/embedded/computer-from-scratch#isa-design">

> **说明**：存储设备选择位 `0` 表示数据内存，`1` 表示外设寄存器。指令集如下：
>
> | 指令名称 | `opcode` | 说明 |
> | :--- | :--- | :--- |
> | `save` | `000` | 将寄存器的值保存到数据存储 |
> | `ld` | `001` | 将数据存储的值加载到寄存器 |
> | `add` | `010` | 寄存器累加数据存储的值 |
> | `sub` | `011` | 寄存器减去数据存储的值 |
> | `and` | `100` | 寄存器的值和数据存储的值取与 |
> | `or` | `101` | 寄存器的值和数据存储的值取或 |
> | `lshift` | `110` | 寄存器左移 `n` 位（`n` 由数据存储指定） |
> | `rshift` | `111` | 寄存器右移 `n` 位（`n` 由数据存储指定） |

<template #answer>

**`001 0 1001`**（即 `0b00101001`）

- `5~7` 位（`opcode`）：加载指令 `ld` 对应 `001`
- `4` 位（`Dev`）：数据内存对应 `0`
- `0~3` 位（地址 `A`）：十进制 `9` 对应二进制 `1001`

</template>
</ExerciseItem>

</ExerciseBoard>
