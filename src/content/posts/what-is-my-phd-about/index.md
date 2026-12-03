---
title: "What is my PhD about?"
description: "This is an attempt to explain my PhD research (and the manuscript) in an ELI15 (Explain like I am 15) manner with some poorly drawn sketches."
date: 2022-06-14
section: math-and-tech
tags: []
draft: true
---
This is an attempt to explain my PhD research (and the manuscript) in an ELI15 (Explain like I am 15) manner with some poorly drawn sketches.

First, let me explain what is massive Machine Type Communication (MTC) and why it is so challenging to have an up and running mMTC. In my opinion, mMTC is one of the very few aspects of the Internet of Things (IoT) which could live up to the hype. It successfully avoids the financial/political turmoils which are inherent to the core of the IoT vision. This is not an explanation though. mMTC is a network of massive numbers of nodes (sensors, for example) with one or more data aggregators. The data aggregators receives data from the nodes and make a decision. A practical example would be: moisture sensors in a humongous arable land. The sensors send moisture information to the aggregator. The aggregator might run a scheduling algorithm to turn on/off a set of pumps to maintain a level of moisture throughout the land which would maximise the yield.

It sounds simple. We have gained tremendous improvement in wireless connectivity over the decades, so it should not be a problem if we simply chose one of the technologies (like 4G) and implement it over any mMTC system. However, the truth is: this is far from ideal and using human type communication (HTC) is prohibitively wasteful.

There are several challenges which can directly be attributed to the design fundamentals of any mMTC. The conventional human type communication (HTC) relies on "orthogonal" allocation of resources. Orthogonal is a fancy way of saying that: the resource being used by Bob won't cause any trouble to the resource being used by Alice. In short, there will be little interference among the resources. This resource can be a chunk of frequency band or a short interval of time. It can be a pseudorandom code - or a combination of all of these. Now, the problem is these resources are severely constrained and expensive. On top of that, they are often regulated by the government bodies. So we simply cannot scale up an HTC to serve the *massive* number of nodes in an mMTC system while maintaining the orthogonality. This is our first challenge.

> Human type communication cannot scale well. So we cannot use it in the context of massive Machine Type Communication

Our second challenge is not logistical, rather a hardware one. The nodes in an mMTC system are intentionally made simple so that they consume minuscule power. Because we simply cannot afford to latch expensive lithium-ion batteries in our sensors. That's a surefire way to break our bank. Neither can we go to our land (in our example) and change/charge the battery of the sensors every now and then. This is not an issue in HTC. In HTC, we are literally domesticated by our smartphone charging points. But how this power constraint impose a design challenge? This is where things get really interesting. To understand it better, we need to understand Initial Uplink Synchronisation (ISU) in the modern wireless networks.

ISU sounds heavy and it is indeed a challenging procedure. But the end goal of ISU is simple. That is: to register your
